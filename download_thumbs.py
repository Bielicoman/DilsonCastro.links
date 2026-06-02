import urllib.request
import re
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context

channel_url = 'https://www.youtube.com/@dilson.castro/videos'
output_dir = os.path.join('IMAGENS', 'thumbs')

if not os.path.exists(output_dir):
    os.makedirs(output_dir)

print(f"Buscando vídeos de {channel_url}...")
try:
    req = urllib.request.Request(channel_url, headers={'User-Agent': 'Mozilla/5.0'})
    html = urllib.request.urlopen(req).read().decode('utf-8')
    
    # Encontrar IDs de vídeos (ex: "videoId":"xyz123")
    video_ids = re.findall(r'"videoId":"([a-zA-Z0-9_-]{11})"', html)
    video_ids = list(dict.fromkeys(video_ids)) # Remover duplicatas
    
    print(f"Encontrados {len(video_ids)} vídeos.")
    
    # Limitar a uns 15 thumbnails para a grade
    for i, vid in enumerate(video_ids[:20]):
        thumb_url = f"https://img.youtube.com/vi/{vid}/maxresdefault.jpg"
        fallback_thumb_url = f"https://img.youtube.com/vi/{vid}/hqdefault.jpg"
        
        file_path = os.path.join(output_dir, f"thumb_{i+1:02d}.jpg")
        try:
            req_img = urllib.request.Request(thumb_url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req_img) as response, open(file_path, 'wb') as out_file:
                out_file.write(response.read())
            print(f"Baixado (maxres): {file_path}")
        except Exception as e:
            # Fallback for hqdefault if maxres doesn't exist
            try:
                req_img = urllib.request.Request(fallback_thumb_url, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req_img) as response, open(file_path, 'wb') as out_file:
                    out_file.write(response.read())
                print(f"Baixado (hq): {file_path}")
            except Exception as fallback_e:
                print(f"Falha ao baixar thumbnail do vídeo {vid}: {fallback_e}")
                
except Exception as e:
    print(f"Erro: {e}")

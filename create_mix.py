import os
import subprocess
import time

queries = [
    ("ytsearch1:Dilson Castro Santo pra Sempre", 207, 53),
    ("ytsearch1:Dilson Castro Clamo Jesus", 222, 26),
    ("ytsearch1:Dilson Castro Meu milagre sou eu", 193, 35),
    ("ytsearch1:Dilson Castro É ELE", 330, 53),
    ("ytsearch1:Dilson Castro Super Medley DBV", 311, 26)
]

for i, (q, start, duration) in enumerate(queries):
    out = f"IMAGENS/song{i+1}.%(ext)s"
    print(f"Downloading {q}...")
    subprocess.run(f'yt-dlp -x --audio-format mp3 -o "{out}" "{q}"', shell=True)
    print(f"Trimming clip {i+1}...")
    subprocess.run(f'ffmpeg -y -i "IMAGENS/song{i+1}.mp3" -ss {start} -t {duration} -c copy "IMAGENS/clip{i+1}.mp3"', shell=True)

print("Attempting to clean up full songs...")
time.sleep(2)
for i in range(5):
    try:
        if os.path.exists(f"IMAGENS/song{i+1}.mp3"):
            os.remove(f"IMAGENS/song{i+1}.mp3")
    except Exception as e:
        print(f"Could not remove song{i+1}.mp3: {e}")

print("All clips generated successfully!")

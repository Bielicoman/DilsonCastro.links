import os
import subprocess

# Output file
mix_file = "IMAGENS/mix.mp3"

if os.path.exists(mix_file):
    os.remove(mix_file)

# Queries to download
queries = [
    "ytsearch1:Dilson Castro Modo Poderoso",
    "ytsearch1:Dilson Castro Tudo Pode Fazer",
    "ytsearch1:Dilson Castro Eu me rendo"
]

# Download audio
for i, q in enumerate(queries):
    print(f"Downloading {q}...")
    out = f"IMAGENS/song{i}.%(ext)s"
    cmd = f'yt-dlp -x --audio-format mp3 -o "{out}" "{q}"'
    subprocess.run(cmd, shell=True)

# Trim 20 seconds from each song starting at 1:15 (to catch chorus usually)
for i in range(3):
    print(f"Trimming song {i}...")
    cmd = f'ffmpeg -y -i "IMAGENS/song{i}.mp3" -ss 00:01:15 -t 20 -c copy "IMAGENS/clip{i}.mp3"'
    subprocess.run(cmd, shell=True)

# Crossfade the 3 clips
print("Crossfading clips...")
cmd_mix = (
    'ffmpeg -y -i "IMAGENS/clip0.mp3" -i "IMAGENS/clip1.mp3" -i "IMAGENS/clip2.mp3" '
    '-filter_complex "[0:a][1:a]acrossfade=d=4[a01];[a01][2:a]acrossfade=d=4[out]" -map "[out]" "IMAGENS/mix.mp3"'
)
subprocess.run(cmd_mix, shell=True)

# Cleanup
for i in range(3):
    if os.path.exists(f"IMAGENS/song{i}.mp3"): os.remove(f"IMAGENS/song{i}.mp3")
    if os.path.exists(f"IMAGENS/clip{i}.mp3"): os.remove(f"IMAGENS/clip{i}.mp3")

print("Mix completed successfully!")

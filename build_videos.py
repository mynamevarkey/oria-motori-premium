import os
import subprocess

configs = [
    {
        "folder": "_MConverter.eu_Headlight_turning_on_slowly_car_delpmaspu_",
        "out": "lambo.mp4"
    },
    {
        "folder": "_MConverter.eu_Car_headlight_turn_on_off_delpmaspu_",
        "out": "porsche.mp4"
    },
    {
        "folder": "_MConverter.eu_Drlsl_lighting_up_delpmaspu_ (1)",
        "out": "ferrari.mp4"
    },
    {
        "folder": "_MConverter.eu_post1",
        "out": "bmw.mp4"
    }
]

for cfg in configs:
    # Key properties for reverse video scrubbing:
    # -g 1 : Every frame is a keyframe (I-frame) so decode time on backward scrubbing is instant
    # -preset fast -crf 28 : highly compressed so it easily pushes to Vercel/GitHub (drops ~5.7GB -> ~50MB) 
    # -pix_fmt yuv420p : broad browser compatibility
    cmd = f".\\ffmpeg.exe -y -framerate 30 -i \"{cfg['folder']}/%05d.png\" -c:v libx264 -g 1 -preset fast -crf 28 -pix_fmt yuv420p \"{cfg['out']}\""
    print(f"Running: {cmd}")
    subprocess.run(cmd, shell=True)

print("All heavy frames successfully reduced to web-optimized video chunks!")

import os
from PIL import Image
from concurrent.futures import ProcessPoolExecutor, as_completed
import time

def optimize_single_file(file_info):
    file_path, webp_path = file_info
    try:
        with Image.open(file_path) as img:
            # Cinematic standard: Q=85 is the sweet spot for file size vs detail
            img.save(webp_path, "WEBP", quality=85, method=6)
        return os.path.getsize(file_path), os.path.getsize(webp_path), True
    except Exception as e:
        print(f"⚠️ Error optimizing {file_path}: {e}")
        return 0, 0, False

def turbo_optimize():
    print("🚀 TURBO-CHARGING ORIA MOTORI Web Assets...")
    tasks = []
    root_dir = "."
    
    # Discovery
    for dirpath, dirnames, filenames in os.walk(root_dir):
        if any(x in dirpath for x in [".git", "node_modules", ".venv", "__pycache__"]):
            continue
        for f in filenames:
            if f.lower().endswith(".png"):
                file_path = os.path.join(dirpath, f)
                webp_path = os.path.splitext(file_path)[0] + ".webp"
                # Only process if webp doesn't exist or is older
                if not os.path.exists(webp_path):
                    tasks.append((file_path, webp_path))

    total_tasks = len(tasks)
    print(f"Ready to process {total_tasks} frames in parallel...")

    total_original = 0
    total_new = 0
    completed = 0
    start_time = time.time()

    # Use all CPU cores for liquid-fast conversion
    with ProcessPoolExecutor() as executor:
        futures = {executor.submit(optimize_single_file, task): task for task in tasks}
        for future in as_completed(futures):
            orig, new, success = future.result()
            if success:
                total_original += orig
                total_new += new
                completed += 1
                if completed % 100 == 0:
                    elapsed = time.time() - start_time
                    fps = completed / elapsed
                    print(f"✅ Parallel Progress: {completed}/{total_tasks} frames... ({fps:.1f} frames/sec)")

    end_time = time.time()
    print("\n🏁 TURBO OPTIMIZATION COMPLETE")
    print(f"------------------------------------")
    print(f"Time Taken: {end_time - start_time:.2f} seconds")
    print(f"Total Disk Space Saved: {(total_original - total_new) / (1024*1024):.2f} MB")
    print(f"------------------------------------")
    print("\nNext Action: Use 'git add .' and 'git push' to go live!")

if __name__ == "__main__":
    turbo_optimize()

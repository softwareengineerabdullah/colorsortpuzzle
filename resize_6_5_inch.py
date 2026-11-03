import os
from PIL import Image

src_dir = '/Users/abdullahtolak/Downloads/Color sort puzzle foto/AppStore_1170_2532_Cropped_Top'
dest_dir = '/Users/abdullahtolak/Downloads/Color sort puzzle foto/AppStore_1284_2778_Final'

if not os.path.exists(dest_dir):
    os.makedirs(dest_dir)

for filename in os.listdir(src_dir):
    if filename.lower().endswith('.png'):
        file_path = os.path.join(src_dir, filename)
        try:
            with Image.open(file_path) as img:
                # Resize directly to 1284x2778
                resized_img = img.resize((1284, 2778), Image.Resampling.LANCZOS)
                
                output_path = os.path.join(dest_dir, filename)
                resized_img.save(output_path, 'PNG')
                print(f"Processed: {filename}")
        except Exception as e:
            print(f"Error on {filename}: {e}")

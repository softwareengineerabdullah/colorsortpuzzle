import os
from PIL import Image

src_dir = '/Users/abdullahtolak/Downloads/Color sort puzzle foto'
dest_dir = '/Users/abdullahtolak/Downloads/Color sort puzzle foto/AppStore_1170_2532_Cropped_Top'

if not os.path.exists(dest_dir):
    os.makedirs(dest_dir)

# the status bar is around 100 pixels on 828x1792 (iOS). We'll crop 110.
CROP_PIXELS = 110 

for filename in os.listdir(src_dir):
    if filename.lower().endswith('.png'):
        file_path = os.path.join(src_dir, filename)
        try:
            with Image.open(file_path) as img:
                width, height = img.size
                
                # We crop the top CROP_PIXELS.
                # Box is (left, upper, right, lower)
                cropped_img = img.crop((0, CROP_PIXELS, width, height))
                
                # Resize back to 1170x2532 exactly
                resized_img = cropped_img.resize((1170, 2532), Image.Resampling.LANCZOS)
                
                output_path = os.path.join(dest_dir, filename)
                resized_img.save(output_path, 'PNG')
                print(f"Processed: {filename}")
        except Exception as e:
            print(f"Error on {filename}: {e}")

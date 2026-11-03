import os
from PIL import Image

src_dir = '/Users/abdullahtolak/Downloads/Color sort puzzle foto/AppStore_1170_2532_Cropped_Top'
dest_dir = '/Users/abdullahtolak/Downloads/Color sort puzzle foto/AppStore_iPad_2048_2732'

if not os.path.exists(dest_dir):
    os.makedirs(dest_dir)

# Background color of ColorSortPuzzle
bg_color = (26, 26, 46) # #1a1a2e
target_size = (2048, 2732)

for filename in os.listdir(src_dir):
    if filename.lower().endswith('.png'):
        file_path = os.path.join(src_dir, filename)
        try:
            with Image.open(file_path) as img:
                # Resize height to 2732, width proportional
                w_percent = (target_size[1] / float(img.size[1]))
                new_w = int((float(img.size[0]) * float(w_percent)))
                
                resized_img = img.resize((new_w, target_size[1]), Image.Resampling.LANCZOS)
                
                # Create background
                new_im = Image.new("RGB", target_size, bg_color)
                
                # Paste centered
                x_offset = (target_size[0] - new_w) // 2
                new_im.paste(resized_img, (x_offset, 0))
                
                output_path = os.path.join(dest_dir, filename)
                new_im.save(output_path, 'PNG')
                print(f"iPad Processed: {filename}")
        except Exception as e:
            print(f"Error on {filename}: {e}")

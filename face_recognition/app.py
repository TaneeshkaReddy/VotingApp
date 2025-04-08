# from flask import Flask, request, jsonify
# from deepface import DeepFace
# import cv2
# import numpy as np
# import base64
# import tempfile
# import os

# app = Flask(__name__)

# @app.route("/compare-faces", methods=["POST"])
# def compare_faces():
#     try:
#         data = request.json
#         image1_base64 = data["image1"]
#         image2_base64 = data["image2"]

#         def base64_to_image(base64_str):
#             try:
#                 if "base64," in base64_str:
#                     base64_str = base64_str.split("base64,")[1]
#                 padding = len(base64_str) % 4
#                 if padding > 0:
#                     base64_str += "=" * (4 - padding)
#                 image_data = base64.b64decode(base64_str)
#                 np_array = np.frombuffer(image_data, np.uint8)
#                 image = cv2.imdecode(np_array, cv2.IMREAD_COLOR)
#                 if image is None:
#                     raise ValueError("Decoded image is empty or invalid.")
#                 return image
#             except Exception as e:
#                 raise ValueError(f"Invalid Base64 image: {e}")

#         image1 = base64_to_image(image1_base64)
#         image2 = base64_to_image(image2_base64)

#         # Resize images to (224, 224)
#         target_size = (224, 224)
#         image1_resized = cv2.resize(image1, target_size)
#         image2_resized = cv2.resize(image2, target_size)

#         # Convert BGR to RGB for DeepFace
#         image1_resized = cv2.cvtColor(image1_resized, cv2.COLOR_BGR2RGB)
#         image2_resized = cv2.cvtColor(image2_resized, cv2.COLOR_BGR2RGB)

#         # Save images to temporary files
#         temp1 = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False)
#         temp2 = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False)
        
#         try:
#             cv2.imwrite(temp1.name, image1_resized)
#             cv2.imwrite(temp2.name, image2_resized)

#             # Pass file paths to DeepFace
#             result = DeepFace.verify(temp1.name, temp2.name, model_name="VGG-Face")
        
#         finally:
#             # Ensure temp files are deleted after processing
#             temp1.close()
#             temp2.close()
#             os.remove(temp1.name)
#             os.remove(temp2.name)

#         return jsonify({"verified": result["verified"]})
    
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

# if __name__ == "__main__":
#     app.run(host="0.0.0.0", port=5001)



# from flask import Flask, request, jsonify
# from deepface import DeepFace
# import cv2
# import numpy as np
# import base64
# import tempfile
# import os
# import requests
# from io import BytesIO
# from PIL import Image

# app = Flask(__name__)

# def url_to_image(url):
#     try:
#         response = requests.get(url)
#         response.raise_for_status()
#         img = Image.open(BytesIO(response.content))
#         return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
#     except Exception as e:
#         raise ValueError(f"Failed to fetch image from URL: {str(e)}")

# def base64_to_image(base64_str):
#     try:
#         if "base64," in base64_str:
#             base64_str = base64_str.split("base64,")[1]
        
#         padding = len(base64_str) % 4
#         if padding > 0:
#             base64_str += "=" * (4 - padding)
        
#         image_data = base64.b64decode(base64_str)
#         np_array = np.frombuffer(image_data, np.uint8)
#         image = cv2.imdecode(np_array, cv2.IMREAD_COLOR)
        
#         if image is None:
#             raise ValueError("Failed to decode image - empty or invalid data")
        
#         return image
#     except Exception as e:
#         raise ValueError(f"Image processing error: {str(e)}")

# @app.route("/verify-face", methods=["POST"])
# def verify_face():
#     try:
#         data = request.json
#         if not data or "new_img" not in data or "old_img" not in data:
#             return jsonify({"error": "Both new_img and old_img are required"}), 400
        
#         # Process new image (base64)
#         new_image = base64_to_image(data["new_img"])
        
#         # Process old image (URL)
#         if data["old_img"].startswith(('http://', 'https://')):
#             old_image = url_to_image(data["old_img"])
#         else:
#             old_image = base64_to_image(data["old_img"])
        
#         # Resize and convert color space
#         target_size = (224, 224)
#         new_image = cv2.resize(new_image, target_size)
#         old_image = cv2.resize(old_image, target_size)
#         new_image = cv2.cvtColor(new_image, cv2.COLOR_BGR2RGB)
#         old_image = cv2.cvtColor(old_image, cv2.COLOR_BGR2RGB)
        
#         # Compare faces
#         result = DeepFace.verify(
#             img1_path=old_image,
#             img2_path=new_image,
#             model_name="VGG-Face",
#             detector_backend="retinaface",
#             distance_metric="cosine",
#             enforce_detection=True,
#             align=True
#         )
        
#         return jsonify({
#             "verified": result["verified"],
#             "confidence": float(1 - result["distance"]),
#             "message": "Faces match" if result["verified"] else "Faces do not match"
#         })
        
#     except ValueError as ve:
#         return jsonify({"error": str(ve)}), 400
#     except Exception as e:
#         return jsonify({"error": f"Face verification failed: {str(e)}"}), 500

# if __name__ == "__main__":
#     app.run(host="0.0.0.0", port=5001, debug=True)


import time
from flask import Flask, request, jsonify
from deepface import DeepFace
import cloudinary
import cloudinary.api
import os
from urllib.parse import urlparse
import logging
from dotenv import load_dotenv
from PIL import Image
import io
import base64
import requests

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Configure Cloudinary
cloudinary.config(
    cloud_name=os.getenv('CLOUDINARY_CLOUD_NAME'),
    api_key=os.getenv('CLOUDINARY_API_KEY'),
    api_secret=os.getenv('CLOUDINARY_API_SECRET'),
    secure=True
)

def resize_image_base64(image_base64):
    img_data = base64.b64decode(image_base64.split(',')[1])
    img = Image.open(io.BytesIO(img_data)).convert("RGB")
    img = img.resize((224, 224))
    buffer = io.BytesIO()
    img.save(buffer, format="JPEG")
    encoded_img = base64.b64encode(buffer.getvalue()).decode("utf-8")
    return f"data:image/jpeg;base64,{encoded_img}"

# @app.route('/compare-faces', methods=['POST'])
# def compare_faces():
#     try:
#         data = request.json
        
#         # Validate input
#         if not data or 'image1' not in data or 'image2' not in data:
#             logger.error("Missing required parameters")
#             return jsonify({
#                 "error": "Both image1 (URL) and image2 (base64) are required",
#                 "success": False
#             }), 400

#         start_time = time.time()
#         image2_resized = resize_image_base64(data['image2'])

#         # Verify faces using DeepFace
#         result = DeepFace.verify(
#             img1_path=data['image1'],
#             img2_path=image2_resized,
#             model_name="Facenet",
#             detector_backend="opencv",
#             enforce_detection=True,
#             align=True
#         )

#         processing_time = time.time() - start_time
#         print(f"Face verification took {processing_time:.2f} seconds")

#         confidence = 1 - result['distance']
#         verified = result.get("verified", False)

#         logger.info(f"Face verification result: {verified}, Confidence: {confidence:.2f}")

#         if not verified:
#             return jsonify({
#                 "verified": False,
#                 "message": "Faces do not match. Please try again.",
#                 "confidence": float(confidence),
#                 "threshold": float(result['threshold']),
#                 "model": "Facenet",
#                 "success": True
#             })

#         return jsonify({
#             "verified": True,
#             "message": "Faces matched successfully!",
#             "confidence": float(confidence),
#             "threshold": float(result['threshold']),
#             "model": "Facenet",
#             "success": True
#         })

#     except ValueError as ve:
#         logger.error(f"Validation error: {str(ve)}")
#         return jsonify({
#             "error": f"Validation error: {str(ve)}",
#             "success": False
#         }), 400


#     except Exception as e:
#         logger.error(f"Face verification failed: {str(e)}")
#         return jsonify({
#             "error": "Face verification failed. Please ensure both images are clear and have visible faces.",
#             "technicalDetails": str(e),
#             "success": False
#         }), 500
@app.route('/compare-faces', methods=['POST'])
def compare_faces():
    try:
        data = request.json

        # Validate input
        if not data or 'image1' not in data or 'image2' not in data:
            logger.error("Missing required parameters")
            return jsonify({
                "error": "Both image1 (URL) and image2 (base64) are required",
                "success": False
            }), 400

        start_time = time.time()

        # Resize second image from base64
        try:
            image2_resized = resize_image_base64(data['image2'])
        except Exception as e:
            logger.error(f"Invalid base64 image: {str(e)}")
            return jsonify({
                "error": "The second image could not be processed. Please provide a valid image.",
                "success": False
            }), 400

        # Try DeepFace verification
        try:
            result = DeepFace.verify(
                img1_path=data['image1'],
                img2_path=image2_resized,
                model_name="Facenet",
                detector_backend="opencv",
                enforce_detection=True,
                align=True
            )
        except ValueError as ve:
            logger.error(f"No face detected: {str(ve)}")
            return jsonify({
                "error": "No face detected in one or both images. Please try with clear face images.",
                "success": False
            }), 400
        except Exception as e:
            logger.error(f"Face verification failed: {str(e)}")
            return jsonify({
                "error": "Face verification failed. Please ensure both images are clear and have visible faces.",
                "technicalDetails": str(e),
                "success": False
            }), 500

        # Compute confidence and result
        processing_time = time.time() - start_time
        print(f"Face verification took {processing_time:.2f} seconds")

        confidence = 1 - result['distance']
        verified = result.get("verified", False)

        logger.info(f"Face verification result: {verified}, Confidence: {confidence:.2f}")

        if not verified:
            return jsonify({
                "verified": False,
                "message": "Faces do not match. Please try again.",
                "confidence": float(confidence),
                "threshold": float(result['threshold']),
                "model": "Facenet",
                "success": True
            })

        return jsonify({
            "verified": True,
            "message": "Faces matched successfully!",
            "confidence": float(confidence),
            "threshold": float(result['threshold']),
            "model": "Facenet",
            "success": True
        })

    except Exception as e:
        logger.error(f"Unexpected server error: {str(e)}")
        return jsonify({
            "error": "An unexpected error occurred. Please try again later.",
            "technicalDetails": str(e),
            "success": False
        }), 500


if __name__ == '__main__':
    # Validate Cloudinary configuration
    required_env_vars = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']
    missing_vars = [var for var in required_env_vars if not os.getenv(var)]
    
    if missing_vars:
        logger.error(f"Missing required environment variables: {', '.join(missing_vars)}")
        exit(1)
    
    app.run(host='0.0.0.0', port=5001, debug=os.getenv('FLASK_DEBUG', 'false').lower() == 'true')
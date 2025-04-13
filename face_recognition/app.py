import time
from flask import Flask, request, jsonify
from deepface import DeepFace
import os
from urllib.parse import urlparse
import logging
from PIL import Image
import io
import base64
import requests



# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)



def resize_image_base64(image_base64):
    img_data = base64.b64decode(image_base64.split(',')[1])
    img = Image.open(io.BytesIO(img_data)).convert("RGB")
    img = img.resize((224, 224))
    buffer = io.BytesIO()
    img.save(buffer, format="JPEG")
    encoded_img = base64.b64encode(buffer.getvalue()).decode("utf-8")
    return f"data:image/jpeg;base64,{encoded_img}"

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
    app.run(host='0.0.0.0', port=5001, debug=os.getenv('FLASK_DEBUG', 'false').lower() == 'true')
from flask import Flask, request, jsonify
from deepface import DeepFace
import cv2
import numpy as np
import base64
import tempfile
import os

app = Flask(__name__)

@app.route("/compare-faces", methods=["POST"])
def compare_faces():
    try:
        data = request.json
        image1_base64 = data["image1"]
        image2_base64 = data["image2"]

        def base64_to_image(base64_str):
            try:
                if "base64," in base64_str:
                    base64_str = base64_str.split("base64,")[1]
                padding = len(base64_str) % 4
                if padding > 0:
                    base64_str += "=" * (4 - padding)
                image_data = base64.b64decode(base64_str)
                np_array = np.frombuffer(image_data, np.uint8)
                image = cv2.imdecode(np_array, cv2.IMREAD_COLOR)
                if image is None:
                    raise ValueError("Decoded image is empty or invalid.")
                return image
            except Exception as e:
                raise ValueError(f"Invalid Base64 image: {e}")

        image1 = base64_to_image(image1_base64)
        image2 = base64_to_image(image2_base64)

        # Resize images to (224, 224)
        target_size = (224, 224)
        image1_resized = cv2.resize(image1, target_size)
        image2_resized = cv2.resize(image2, target_size)

        # Convert BGR to RGB for DeepFace
        image1_resized = cv2.cvtColor(image1_resized, cv2.COLOR_BGR2RGB)
        image2_resized = cv2.cvtColor(image2_resized, cv2.COLOR_BGR2RGB)

        # Save images to temporary files
        temp1 = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False)
        temp2 = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False)
        
        try:
            cv2.imwrite(temp1.name, image1_resized)
            cv2.imwrite(temp2.name, image2_resized)

            # Pass file paths to DeepFace
            result = DeepFace.verify(temp1.name, temp2.name, model_name="VGG-Face")
        
        finally:
            # Ensure temp files are deleted after processing
            temp1.close()
            temp2.close()
            os.remove(temp1.name)
            os.remove(temp2.name)

        return jsonify({"verified": result["verified"]})
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)



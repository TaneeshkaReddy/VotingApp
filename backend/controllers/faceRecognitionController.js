const axios = require("axios");
const cloudinary = require("cloudinary").v2;
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

function extractBase64Data(dataUrl) {
  const prefix = "base64,";
  const index = dataUrl.indexOf(prefix);
  if (index === -1) {
    return dataUrl; // If no prefix, assume it's already pure base64
  }
  return dataUrl.substring(index + prefix.length);
}

async function fetchImageAsBase64(imageUrl) {
  try {
    console.log("Fetching image from URL:", imageUrl);

    // Clear the buffer (optional, but recommended)
    let buffer = Buffer.alloc(0); // Create an empty buffer

    // Fetch the image from the URL
    const response = await axios.get(imageUrl, { responseType: "arraybuffer" });

    // Clear the buffer again (optional, but recommended)
    buffer = Buffer.alloc(0);

    // Convert the fetched data to a buffer
    buffer = Buffer.from(response.data, "binary");

    // Convert the buffer to a base64 string
    const base64Image = buffer.toString("base64");

    console.log("Fetched Image (Base64):", base64Image.substring(0, 50) + "..."); // Log first 50 characters
    return base64Image;
  } catch (error) {
    console.error("Error fetching or converting image:", error);
    throw error;
  }
}




// Face verification handler
// exports.verifyFace = async (req, res) => {
//   try {
//     const { new_img, old_img } = req.body;

//     if (!new_img || !old_img) {
//       return res.status(400).json({ message: "Both new_img and old_img are required." });
//     }

//     console.log("Received new_img (Base64):", new_img.substring(0, 50) + "...");
//     console.log("Received old_img (URL):", old_img);

//     const OldImageBase64 = await fetchImageAsBase64(old_img);
//     const pureNewImg = extractBase64Data(new_img);

//     console.log("Old Image (Base64):", OldImageBase64.substring(0, 50) + "...");
//     console.log("New Image (Base64):", pureNewImg.substring(0, 50) + "...");

//     const pythonServiceUrl = process.env.PYTHON_SERVICE_URL || "http://127.0.0.1:5001";
//     const response = await axios.post(`${pythonServiceUrl}/compare-faces`, {
//       image1: old_img, //public id
//       image2: pureNewImg, //base 64
//     });

//     if (response.data.error) {
//       return res.status(500).json({ message: response.data.error });
//     }

//     return res.status(200).json(response.data);
//   } catch (error) {
//     console.error("Face verification error:", error);
//     return res.status(500).json({ message: "Face verification failed." });
//   }
// };
// exports.verifyFace = async (req, res) => {
//   try {
//     const { new_img, public_id } = req.body;

//     // Validate input
//     if (!new_img || !public_id) {
//       return res.status(400).json({
//         success: false,
//         message: "Both new_img (base64) and public_id are required"
//       });
//     }

//     // Validate base64 format
//     const base64Regex = /^data:image\/([a-zA-Z]*);base64,([^\"]*)$/;
//     if (!base64Regex.test(new_img)) {
//       return res.status(400).json({
//         success: false,
//         message: "new_img must be a valid base64 image string"
//       });
//     }

//     // Generate optimized Cloudinary URL
//     const old_img_url = cloudinary.url(public_id, {
//       quality: "auto:best",
//       fetch_format: "auto",
//       secure: true,
//       sign_url: true // Recommended for sensitive images
//     });

//     // Call Python face comparison service
//     const pythonServiceUrl = process.env.PYTHON_SERVICE_URL || "http://127.0.0.1:5001";
//     const response = await axios.post(`${pythonServiceUrl}/compare-faces`, {
//       image1: old_img_url, // Cloudinary URL
//       image2: new_img     // Base64 image
//     }, {
//       timeout: 120000,
//       headers: {
//         'Content-Type': 'application/json',
//       }
//     });

//     // Handle response
//     if (response.data?.error) {
//       return res.status(500).json({
//         success: false,
//         message: "Face comparison failed",
//         error: response.data.error
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       verified: response.data.verified,
//       confidence: response.data.confidence,
//       model: response.data.model || "ArcFace"
//     });

//   } catch (error) {
//     console.error("Face verification error:", error);

//     // Handle specific error cases
//     if (error.code === "ECONNABORTED") {
//       return res.status(504).json({
//         success: false,
//         message: "Face verification service timeout"
//       });
//     }

//     if (error.response) {
//       return res.status(error.response.status).json({
//         success: false,
//         message: error.response.data?.message || "Face verification service error",
//         details: error.response.data?.error
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Internal server error during face verification"
//     });
//   }
// };

exports.verifyFace = async (req, res) => {
  try {
    const { new_img, public_id } = req.body;

    if (!new_img || !public_id) {
      return res.status(400).json({
        success: false,
        message: "Both new_img (base64) and public_id are required"
      });
    }

    const base64Regex = /^data:image\/([a-zA-Z]*);base64,([^\"]*)$/;
    if (!base64Regex.test(new_img)) {
      return res.status(400).json({
        success: false,
        message: "new_img must be a valid base64 image string"
      });
    }

    const old_img_url = cloudinary.url(public_id, {
      quality: "auto:best",
      fetch_format: "auto",
      secure: true,
      sign_url: true
    });

    const pythonServiceUrl = process.env.PYTHON_SERVICE_URL || "http://127.0.0.1:5001";
    const response = await axios.post(`${pythonServiceUrl}/compare-faces`, {
      image1: old_img_url,
      image2: new_img
    }, {
      timeout: 120000,
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (response.data?.error) {
      return res.status(400).json({
        success: false,
        message: response.data.error,
        technicalDetails: response.data.technicalDetails || null
      });
    }

    return res.status(200).json({
      success: true,
      verified: response.data.verified,
      confidence: response.data.confidence,
      model: response.data.model || "Facenet"
    });

  } catch (error) {
    console.error("Face verification error:", error);

    if (error.code === "ECONNABORTED") {
      return res.status(504).json({
        success: false,
        message: "Face verification service timeout"
      });
    }

    if (error.response) {
      // 🌟 This is the important fix!
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data?.error || "Face verification service error",
        technicalDetails: error.response.data?.technicalDetails || null
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error during face verification"
    });
  }
};

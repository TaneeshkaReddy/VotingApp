const axios = require("axios");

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
exports.verifyFace = async (req, res) => {
  try {
    const { new_img, old_img } = req.body;

    if (!new_img || !old_img) {
      return res.status(400).json({ message: "Both new_img and old_img are required." });
    }

    console.log("Received new_img (Base64):", new_img.substring(0, 50) + "...");
    console.log("Received old_img (URL):", old_img);

    const OldImageBase64 = await fetchImageAsBase64(old_img);
    const pureNewImg = extractBase64Data(new_img);

    console.log("Old Image (Base64):", OldImageBase64.substring(0, 50) + "...");
    console.log("New Image (Base64):", pureNewImg.substring(0, 50) + "...");

    const pythonServiceUrl = process.env.PYTHON_SERVICE_URL || "http://127.0.0.1:5001";
    const response = await axios.post(`${pythonServiceUrl}/compare-faces`, {
      image1: OldImageBase64,
      image2: pureNewImg,
    });

    if (response.data.error) {
      return res.status(500).json({ message: response.data.error });
    }

    return res.status(200).json(response.data);
  } catch (error) {
    console.error("Face verification error:", error);
    return res.status(500).json({ message: "Face verification failed." });
  }
};
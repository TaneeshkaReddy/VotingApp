const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail", // Use your email provider
  auth: {
    user: "madhusudhan3701@gmail.com",
    pass: "lrcg gwrt mnpj vdai",
  },
});

exports.sendOTP = (email, otp) => {
  transporter.sendMail({
    from: "madhusudhan3701@gmail.com",
    to: email,
    subject: "Your OTP Code",
    text: `Your OTP code is: ${otp}`,
  }, (err, info) => {
    if (err) {
      console.error("Error sending email:", err);
    } else {
      console.log("Email sent:", info.response);
    }
  });
};
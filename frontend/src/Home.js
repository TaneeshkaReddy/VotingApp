// import React, { useEffect } from "react";
// import { Link } from "react-router-dom";
// import "./Home.css";

// const Home = () => {
//   useEffect(() => {
//     // This ensures the script works only once
//     if (!window.google || !window.google.translate) return;
//     if (!document.getElementById("google_translate_element")) return;

//     new window.google.translate.TranslateElement(
//       {
//         pageLanguage: "en",
//         includedLanguages: "en,hi,ta,te,ml,bn,gu,mr,pa,kn,ur,fr,es,de,zh-CN,ja,ko,ru,it,tr,ar",
//         layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
//       },
//       "google_translate_element"
//     );
//   }, []);

//   return (
//     <div className="home-container">
//       <div id="google_translate_element" style={{ position: "absolute", top: 10, right: 10 }}></div>

//       <h1 className="home-title">Welcome to the Voting DApp</h1>
//       <div className="home-buttons">
//         <Link to="/admin">
//           <button className="home-button admin">Admin</button>
//         </Link>
//         <Link to="/user">
//           <button className="home-button user">User</button>
//         </Link>
//         <Link to="/results">
//           <button className="home-button results">View Results</button>
//         </Link>
//       </div>
//     </div>
//   );
// };

// export default Home;

import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const Home = () => {
  // useEffect(() => {
  //   const loadGoogleTranslate = () => {
  //     if (!window.google || !window.google.translate) {
  //       const script = document.createElement('script');
  //       script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  //       script.async = true;
  //       document.body.appendChild(script);
        
  //       window.googleTranslateElementInit = () => {
  //         new window.google.translate.TranslateElement(
  //           {
  //             pageLanguage: "en",
  //             includedLanguages: "en,hi,ta,te,ml,bn,gu,mr,pa,kn,ur,fr,es,de,zh-CN,ja,ko,ru,it,tr,ar",
  //             layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
  //           },
  //           "google_translate_element"
  //         );
  //       };
  //     } else if (document.getElementById("google_translate_element")) {
  //       new window.google.translate.TranslateElement(
  //         {
  //           pageLanguage: "en",
  //           includedLanguages: "en,hi,ta,te,ml,bn,gu,mr,pa,kn,ur,fr,es,de,zh-CN,ja,ko,ru,it,tr,ar",
  //           layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
  //         },
  //         "google_translate_element"
  //       );
  //     }
  //   };

  //   loadGoogleTranslate();
  // }, []);

  return (
    <div className="home-container">
      {/* <div className="google-translate-container" id="google_translate_element"></div> */}

      <h1 className="home-title">Welcome to the Voting DApp</h1>
      <div className="home-buttons">
        <Link to="/admin">
          <button className="home-button admin">Admin</button>
        </Link>
        <Link to="/user">
          <button className="home-button user">User</button>
        </Link>
        <Link to="/results">
          <button className="home-button results">View Results</button>
        </Link>
      </div>
    </div>
  );
};

export default Home;
import * as AuthSession from "expo-auth-session";

export const GOOGLE_CLIENT_ID_WEB =
  "895257126353-hbm2c0ikbmvpn2l7s8cvugcq9qic6dva.apps.googleusercontent.com";
export const GOOGLE_CLIENT_ID_IOS =
  "895257126353-b6t0h4p25qop582jsn9u5mm1ov8olmed.apps.googleusercontent.com";
export const GOOGLE_CLIENT_ID_ANDROID =
  "895257126353-4e8tr8makond4g12mn5r1bep6kv7c7kf.apps.googleusercontent.com";

// redirect URIs (expo)
export const REDIRECT_URI =AuthSession.makeRedirectUri({
  useProxy: true,
  scheme: "mygallery", // you can pick any custom scheme
});


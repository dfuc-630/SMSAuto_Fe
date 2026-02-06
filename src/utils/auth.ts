/* eslint-disable @typescript-eslint/no-explicit-any */

import { User } from "../types";

export const LocalStorageEventTarget = new EventTarget();

export const setAccessTokenToLS = (access_token: string) => {
  localStorage.setItem("access_token", access_token);
};
export const setRefreshTokenToLS = (refresh_token: string) => {
  localStorage.setItem("refresh_token", refresh_token);
}
export const clearLS = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("profile");
  const clearLSEvent = new Event("clearLS");
  LocalStorageEventTarget.dispatchEvent(clearLSEvent);
};

export const getAccessTokenFromLS = () => 
  localStorage.getItem("access_token") || "";

export const getRefreshTokenFromLS = () =>
  localStorage.getItem("refresh_token") || "";

export const removeProfileFromLS = () => {
  localStorage.removeItem("profile");
};

export const getProfileFromLS = () => {
  try {
    const profile = localStorage.getItem("profile");
    return profile ? JSON.parse(profile) : null;
  } catch (error) {
    console.error("Error parsing profile from localStorage:", error);
    removeProfileFromLS(); 
    return null;
  }
};

export const setProfileToLS = (profile: User) => {
  try {
    localStorage.setItem("profile", JSON.stringify(profile));
  } catch (error) {
    console.error("Error saving profile to localStorage:", error);
  }
};



// export const getProfileFromLS = () => {
//   const result = localStorage.getItem('profile')
//   // console.log(result)
//   return result ? JSON.parse(result) : null
// }

// export const setProfileToLS = (profile: User) => {
//   localStorage.setItem('profile', JSON.stringify(profile))
// }

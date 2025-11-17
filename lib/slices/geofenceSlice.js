import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  geofences: [],
};

const geofenceSlice = createSlice({
  name: "geofence",
  initialState,
  reducers: {
    setGeofences: (state, action) => {
      state.geofences = action.payload;
    },
  },
});

export const { setGeofences } = geofenceSlice.actions;

export default geofenceSlice.reducer;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Function to check if groups are available in local storage
const getGroupsFromLocalStorage = () => {
  if (typeof window !== "undefined" && window.localStorage) {
    const groups = localStorage.getItem("groups");
    return groups ? JSON.parse(groups) : [];
  }
  return [];
};
export const fetchGroups = createAsyncThunk(
  "groups/fetchGroups",
  async (_, { rejectWithValue }) => {
    try {
      // Check if groups are available in local storage
      const groups = getGroupsFromLocalStorage();
      if (groups.length > 0) {
        return groups;
      }

      const response = await axios.get(`dashboard/management/groups`);
      const fetchedGroups = response.data.result;

      localStorage.setItem("groups", JSON.stringify(fetchedGroups));
      return fetchedGroups;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
// Fetch support groups
export const fetchSupportGroups = createAsyncThunk(
  "groups/fetchSupportGroups",
  async (accountId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `/support/mobily/accountGroups?accountId=${accountId}`
      );
      const fetchedSupportGroups = response.data;

      return fetchedSupportGroups;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch support groups"
      );
    }
  }
);

const groupsSlice = createSlice({
  name: "groups",
  initialState: {
    groups: getGroupsFromLocalStorage("groups"),
    supportGroups: [],
    status: "idle",
    error: null,
  },
  reducers: {
    deleteGroup(state, action) {
      const groupId = action.payload;
      state.groups = state.groups.filter((group) => group.ID !== groupId);
      localStorage.setItem("groups", JSON.stringify(state.groups));
    },
    editGroup(state, action) {
      const editedGroup = action.payload;
      state.groups = state.groups.map((group) =>
        group.ID === editedGroup.ID ? { ...group, ...editedGroup } : group
      );
      localStorage.setItem("groups", JSON.stringify(state.groups));
    },
    addGroup(state, action) {
      const newGroup = action.payload;
      state.groups.push(newGroup);
      localStorage.setItem("groups", JSON.stringify(state.groups));
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Groups
      .addCase(fetchGroups.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchGroups.fulfilled, (state, { payload }) => {
        state.status = "succeeded";
        state.groups = payload;
        localStorage.setItem("groups", JSON.stringify(state.groups));
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })

      // Fetch Support Groups
      .addCase(fetchSupportGroups.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchSupportGroups.fulfilled, (state, { payload }) => {
        state.status = "succeeded";
        state.supportGroups = payload;
        localStorage.setItem(
          "supportGroups",
          JSON.stringify(state.supportGroups)
        );
      })
      .addCase(fetchSupportGroups.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const { deleteGroup, editGroup, addGroup } = groupsSlice.actions;

export default groupsSlice.reducer;

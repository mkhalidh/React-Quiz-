export const reducer = (state, action) => {
  switch (action.type) {
    case "timeOut": {
      // Only set user to true when timeout happens
      if (action.payload.timeOut === true) {
        return { ...state, user: true };
      } else {
        console.log("Invalid data in timeOut reducer");
        return state;
      }
    }

    default:
      return state;
  }
};

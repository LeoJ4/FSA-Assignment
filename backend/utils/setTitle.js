const setTitle = (page = "") => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  let role = "User";

  if (user.role === "admin") {
    role = "Admin";
  }

  if (page) {
    document.title = `${role} | ${page} | AI`;
  } else {
    document.title = `${role} | AI`;
  }
};

export default setTitle;
const express = require("express");
const fs = require("node:fs");

const app = express();
app.use(express.json());

//main function to avoid repeating the readFile and writeFile  function for the data every time when we need to use it
const readUsers = () => {
  const data = fs.readFileSync("users.json", "utf-8");
  return JSON.parse(data);
};

const writeUsers = (data) => {
  fs.writeFileSync("users.json", JSON.stringify(data, null, 2));
};


//1. Create an API that adds a new user to your users stored in a JSON file. (ensure that the email of the new user doesn’t exist before)
app.post("/user", (req, res) => {
  const data = readUsers();
  for (let user of data.users) {
    if (user.email === req.body.email) {
      return res.status(400).json({ message: "Email already exists" });
    }
  }
  const newUser = {
    id: req.body.id,
    name: req.body.name,
    age: req.body.age,
    email: req.body.email
  };

  data.users.push(newUser);
  writeUsers(data);

  res.status(201).json(newUser);
});


//2. Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the params
app.patch("/user{/:id}", (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const data = readUsers();
  const user = data.users.find(u => u.id == id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  Object.assign(user, updates);
  writeUsers(data);

  res.json(user);
});

//3.Create an API that deletes a User by ID. The user id should be retrieved from either the request body or optional params
app.delete("/user{/:id}", (req, res) => {
  const { id } = req.params;

  const data = readUsers();
  const newUsers = data.users.filter(u => u.id != id);

  if (newUsers.length === data.users.length) {
    return res.status(404).json({ message: "User not found" });
  }

  data.users = newUsers;
  writeUsers(data);

  res.json({ message: "User deleted successfully" });
});

//4. Create an API that gets a user by their name. The name will be provided as a query parameter
app.get("/user/getByName", (req, res) => {
  const { name } = req.query;

  const data = readUsers();
  const user = data.users.find(u => u.name === name);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});

//5.Create an API that gets all users from the JSON file.
app.get("/user", (req, res) => {
  const data = readUsers();
  res.json(data.users);
});
//6.Create an API that filters users by minimum age.
app.get("/user/filter", (req, res) => {
  const minAge = Number(req.query.age);

  const data = readUsers();
  const result = data.users.filter(u => u.age >= minAge);

  res.json(result);
});

//7.Create an API that gets User by ID.
app.get("/user{/:id}", (req, res) => {
  const { id } = req.params;

  const data = readUsers();
  const user = data.users.find(u => u.id == id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});



app.listen(3000, () => console.log("Server running on port 3000"));

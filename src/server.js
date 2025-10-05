"use strict";

require('dotenv').config();
const express = require("express");
const { auth } = require('express-openid-connect');
const { requiresAuth } = require('express-openid-connect');
var cons = require('consolidate');
var path = require('path');
let app = express();

const PORT = process.env.PORT || "3000";

const config = {
  authRequired: false,
  auth0Logout: true,
  secret: process.env.AUTH0_SECRET,
  baseURL: process.env.AUTH0_BASE_URL,
  clientID: process.env.AUTH0_CLIENT_ID,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
  clientSecret: process.env.AUTH0_CLIENT_SECRET,
  routes: {
    callback: '/callback'
  }
};

app.use(auth(config));

app.engine('html', cons.swig)
app.set('views', path.join(__dirname, '../views'));
app.set('models', path.join(__dirname, '../models'));
app.set('view engine', 'html');

app.use("/static", express.static(path.join(__dirname, '../static')));

app.get("/",  (req, res) => {
  res.render("index");  
});

app.get("/login", (req, res) => {
  res.oidc.login({ returnTo: '/dashboard' });
});

app.get("/dashboard", requiresAuth() ,(req, res) => {  
    var payload = Buffer.from(req.appSession.id_token.split('.')[1], 'base64').toString('utf-8');
    const userInfo = JSON.parse(payload);
    res.render("dashboard", { user: userInfo });
});

app.listen(parseInt(PORT), () => {
  console.log("Server running on port: " + PORT);
});
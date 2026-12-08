import { useState, useContext } from "react";
import { Form, Button } from "react-bootstrap";
import "./login.css";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../context/UserContext";

import axios from 'axios';
import config from "../../config";
import { saveSession } from "../../auth/tokenStore";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const userContext = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
        const response = await axios.post(config.url+'/auth/login', {
            username: username,
            password: password
        });

        const token = response.data.accessToken;
        saveSession(token, username);
        userContext?.setUser(username);
        navigate('/');
    } catch (error) {
        console.error('Login failed:', error);
        alert('Login fail '+error);
    }
  };

  return (
    <div className="login-page">
      <span className="login-leaf l1" />
      <span className="login-leaf l2" />
      <span className="login-leaf l3" />

      <Form
        className="login-card"
        onSubmit={(e) => {
          e.preventDefault();
          handleLogin();
        }}
      >
        <div className="login-icon">🌿</div>
        <h2 className="login-title">Welcome back</h2>
        <p className="login-sub">Sign in to continue</p>

        <Form.Group className="mb-3">
          <Form.Label>Username</Form.Label>
          <Form.Control
            type="text"
            autoComplete="username"
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </Form.Group>

        <Form.Group className="mb-4">
          <Form.Label>Password</Form.Label>
          <Form.Control
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Form.Group>

        <Button type="submit" className="btn-login">
          Login
        </Button>
      </Form>
    </div>
  );
}

export default Login;
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");
const {rateLimit} = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 5005;


app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
}));

const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
	standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
});



const commonOptions = {
    changeOrigin: true,
    logLevel: 'debug',
    onProxyRes: (proxyRes) => {
        proxyRes.headers['Access-Control-Allow-Origin'] = 'http://localhost:3000';
        proxyRes.headers['Access-Control-Allow-Credentials'] = 'true';
    },
    onError: (err, req, res) => {
        console.error("Proxy Error:", err);
        res.status(500).json({ message: "Proxy Connection Failed" });
    }
};

/* ---------- PROXIES  ---------- */

app.use(limiter);

app.use("/auth-service", createProxyMiddleware({
    ...commonOptions,
    target: process.env.AUTH_SERVICE_URL,
    pathRewrite: { '^/auth-service': '' },
}));

app.use("/job-service", createProxyMiddleware({
    ...commonOptions,
    target: process.env.JOB_SERVICE_URL,
    pathRewrite: { '^/job-service': '' },
}));

app.use("/utils-service", createProxyMiddleware({
    ...commonOptions,
    target: process.env.UTILS_SERVICE_URL,
    pathRewrite: { '^/utils-service': '' },
}));

/* ---------- MIDDLEWARES ---------- */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.listen(PORT, () => {
    console.log(`API Gateway stable on port ${PORT}`);
});
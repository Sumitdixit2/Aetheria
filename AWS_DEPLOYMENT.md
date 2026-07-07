# AWS Elastic Beanstalk Deployment Guide

This document describes how to deploy the Aetheria recommendation engine to AWS Elastic Beanstalk using the Docker platform.

---

## Deployment Architecture Overview
- **Deployment Platform**: AWS Elastic Beanstalk running **Docker** on **64bit Amazon Linux 2023**.
- **Container Flow**: Elastic Beanstalk builds the multi-stage `Dockerfile` from the uploaded source. Stage 1 builds the React static files, and Stage 2 runs the Express server.
- **Port Mapping**: The Express server binds to port `8080`. The Beanstalk Nginx proxy automatically detects `EXPOSE 8080` in the `Dockerfile` and routes public HTTP traffic (port `80`) to the container.

---

## Step-by-Step Setup Checklist

### 1. Build the Deployment Package
1. Open a terminal in the project root directory.
2. Run the packaging command:
   ```bash
   npm run package:eb
   ```
3. Verify that `deployment.zip` is created in the project root. This zip file contains the source code and configuration files, excluding local `node_modules` and secret environment variables (`.env`).

### 2. Create the Elastic Beanstalk Application & Environment
1. Log in to the [AWS Management Console](https://console.aws.aws.com/).
2. Navigate to the **Elastic Beanstalk** service.
3. Click **Create application** (or **Create environment**).
4. Fill in the basic configuration:
   - **Application Name**: `aetheria-recommendation-engine`
   - **Platform**: Select **Docker**.
   - **Platform Branch**: Select **Docker running on 64bit Amazon Linux 2023** (latest recommended version).
   - **Platform Version**: Recommended default.
5. In the **Application code** section:
   - Select **Upload your code**.
   - Set the **Version label** (e.g. `v1.0.0`).
   - Click **Choose file** and select the generated `deployment.zip` from your computer.

### 3. Configure Environmental Variables & Instances
1. Click **Configure more options** (do not click *Create platform* immediately, to ensure env variables are set).
2. Find the **Configuration** page or find the **Software** configuration category, then click **Edit**.
3. Under **Environment properties**, add the following key-value pairs:
   - `GEMINI_API_KEY` = `<Your actual Gemini API Key>` *(Obtained from Google AI Studio)*
   - `PORT` = `8080`
   - `NODE_ENV` = `production`
4. Click **Save** to apply the configuration.
5. Review other settings (such as Instance Type, Key Pair for SSH, VPC settings, etc., if custom setups are needed) and click **Create app / environment**.
6. Wait 3–5 minutes for AWS to provision resources, build the Docker container, and start the application.

### 4. Verify the Deployment
1. Once the environment status turns green (**Health: OK**), copy the Environment URL (e.g., `http://aetheria-env.eba-xxxx.us-east-1.elasticbeanstalk.com`).
2. Open the URL in a browser to check that the SPA frontend loads.
3. Submit a query in the frontend or run a curl command to check streaming recommendations:
   ```bash
   curl -X POST -H "Content-Type: application/json" -d "{\"mediaType\":\"Mixed\",\"mood\":\"Curious\"}" http://<your-beanstalk-env-url>/api/recommendations
   ```

---

## Security Best Practices
- **Never commit `.env` files** or hardcode API keys. The `scripts/package-eb.js` bundle script automatically excludes all `.env` files to prevent leakages.
- Always use the Elastic Beanstalk console (or AWS Systems Manager Parameter Store) to provision credentials securely at runtime.
- For production use, configure HTTPS/SSL (port 443) using an AWS Application Load Balancer and AWS Certificate Manager (ACM).

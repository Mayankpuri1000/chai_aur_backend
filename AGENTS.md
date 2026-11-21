# VideoTube

## Project Description

VideoTube is a platform that allows users to watch, share, like, comment on, upload, and download videos.

## Technology Stack

- **Database:** MongoDB
- **Authentication:** Custom JWT-based authentication using cookies
  - Access token
  - Refresh token
- **File Upload:** Multer and Cloudinary
- **API Testing:** Requestly
- **Code Formatting:** Prettier

## Routes

| Route       | Method | URL                                 |
| ----------- | ------ | ----------------------------------- |
| Root        | `GET`  | `http://localhost:3000`             |
| Healthcheck | `GET`  | `http://localhost:3000/healthcheck` |

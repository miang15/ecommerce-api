
# Use Node.js 24
FROM node:24-slim

# Set working directory inside the container
WORKDIR /app

# Copy dependency files first
COPY package.json yarn.lock ./

# Install project dependencies
RUN yarn install --frozen-lockfile

# Copy the remaining project files
COPY . .

# Compile TypeScript into JavaScript
RUN yarn build

# Start the backend
CMD ["yarn", "start"]

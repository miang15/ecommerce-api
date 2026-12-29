# Docker Quick Reference

## 1. Build Image

```bash
docker build -t ecommerce-backend .
```

Builds a Docker image using the Dockerfile in the current directory.

## 2. Docker Compose

### Start application

```bash
docker compose up -d
```

Starts services in detached mode.

### Build and start

```bash
docker compose up -d --build
```

Rebuilds images before starting services.

### Check containers

```bash
docker compose ps
```

Shows service status and port mappings.

### View logs

```bash
docker compose logs
```

### Follow live logs

```bash
docker compose logs -f
```

### Stop services

```bash
docker compose stop
```

Stops containers without removing them.

### Start stopped services

```bash
docker compose start
```

### Stop and remove services

```bash
docker compose down
```

Removes Compose containers and networks. Does not remove images or named volumes by default.

### Validate configuration

```bash
docker compose config
```

Validates the Compose configuration. Its output may contain secrets, so don't share it publicly.

## 3. Container Management

### List running containers

```bash
docker ps
```

### List all containers

```bash
docker ps -a
```

### View container logs

```bash
docker logs ecommerce-backend
```

### Follow container logs

```bash
docker logs -f ecommerce-backend
```

### Open container shell

```bash
docker exec -it ecommerce-backend sh
```

### Stop container

```bash
docker stop ecommerce-backend
```

### Remove container

```bash
docker rm ecommerce-backend
```

### Force remove container

```bash
docker rm -f ecommerce-backend
```

## 4. Image Management

### List images

```bash
docker images
```

### Remove image

```bash
docker rmi ecommerce-backend
```

## 5. Testing API

```bash
curl http://localhost:5001/api/products
```

```bash
curl http://localhost:5001/api/pg-products
```

## 6. Important Notes

- Dockerfile defines how to build an image.
- Docker Compose defines how to run and manage services.
- `up -d` starts services in the background.
- `down` removes Compose containers and networks.
- `--build` forces an image rebuild.
- `localhost` inside a container refers to that container itself.
- On Docker Desktop for Mac, `host.docker.internal` accesses the Mac host.
- Never commit environment files containing secrets.

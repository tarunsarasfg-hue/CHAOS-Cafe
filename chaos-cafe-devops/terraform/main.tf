resource "docker_network" "chaos_net" {
  name = "chaos-cafe-network"
}

resource "docker_image" "chaos_cafe" {
  name = "chaos-cafe:terraform"

  build {
    context    = "${path.module}/.."
    dockerfile = "Dockerfile"
  }

  keep_locally = true
}

resource "docker_container" "chaos_cafe" {
  name  = "chaos-cafe-terraform"
  image = docker_image.chaos_cafe.image_id

  restart = "unless-stopped"

  ports {
    internal = 5000
    external = var.host_port
    ip       = "127.0.0.1"
  }

  networks_advanced {
    name = docker_network.chaos_net.name
  }

  healthcheck {
    test         = ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:5000/health', timeout=2)"]
    interval     = "20s"
    timeout      = "3s"
    retries      = 3
    start_period = "10s"
  }
}

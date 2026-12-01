output "app_url" {
  value = "http://localhost:${var.host_port}"
}

output "container_name" {
  value = docker_container.chaos_cafe.name
}

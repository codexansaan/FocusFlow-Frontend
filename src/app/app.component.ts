import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms'; // 1. Importa esto
import { TaskService, Task } from './services/task.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, FormsModule], // 2. Añádelo aquí
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  listaDeTareas: Task[] = [];
  
  // 3. Objeto para la nueva tarea
  nuevaTarea: Task = {
    title: '',
    description: '',
    completed: false,
    priority: 'Baja'
  };

  filtroActual: string = 'Todas';

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.cargarTareas();
  }

  cargarTareas(): void {
    this.taskService.getTasks().subscribe(data => this.listaDeTareas = data);
  }

  // 4. Método para guardar
  agregarTarea(): void {
    if (this.nuevaTarea.title.trim()) {
      this.taskService.createTask(this.nuevaTarea).subscribe({
        next: (tareaCreada) => {
          this.listaDeTareas.push(tareaCreada); // La añadimos a la lista visual
          this.nuevaTarea = { title: '', description: '', completed: false, priority: 'Baja' }; // Limpiamos el form
        },
        error: (err) => console.error('Error al guardar:', err)
      });
    }
  }

  // Método para eliminar una tarea
eliminarTarea(id?: number): void {
  if (id !== undefined) {
    this.taskService.deleteTask(id).subscribe({
      next: () => {
        // Filtramos la lista local para quitar la tarea borrada sin recargar la página
        this.listaDeTareas = this.listaDeTareas.filter(t => t.id !== id);
      },
      error: (err) => console.error('Error al eliminar:', err)
    });
  }
}

toggleCompletada(task: Task): void {
  if (task.id !== undefined) {
    // 1. Cambiamos el estado localmente para que sea instantáneo
    task.completed = !task.completed;

    // 2. Enviamos el cambio al servidor
    this.taskService.updateTask(task.id, task).subscribe({
      next: (tareaActualizada) => {
        console.log('Tarea actualizada en la DB:', tareaActualizada);
      },
      error: (err) => {
        // 3. Si hay un error, revertimos el cambio en la pantalla
        task.completed = !task.completed;
        console.error('No se pudo actualizar:', err);
      }
    });
  }
}

obtenerTareasFiltradas(): Task[] {
  if (this.filtroActual === 'Todas') {
    return this.listaDeTareas;
  }
  return this.listaDeTareas.filter(t => t.priority === this.filtroActual);
}



}
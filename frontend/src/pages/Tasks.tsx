import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Spinner, Pagination, Badge } from 'react-bootstrap';
import { useTasks, Task } from '../contexts/TaskContext';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import { Plus, Filter, Search, X } from 'lucide-react';

const Tasks: React.FC = () => {
  const {
    tasks,
    loading,
    error,
    filters,
    pagination,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    changeTaskPriority,
    setFilters,
    clearError
  } = useTasks();

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [statusFilter, setStatusFilter] = useState(filters.status || '');
  const [priorityFilter, setPriorityFilter] = useState(filters.priority || '');

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await createTask(taskData);
      setShowTaskForm(false);
    } catch (error) {
      // Error manejado en el contexto
    }
  };

  const handleUpdateTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editingTask) return;
    
    try {
      await updateTask(editingTask.id, taskData);
      setEditingTask(null);
    } catch (error) {
      // Error manejado en el contexto
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
      try {
        await deleteTask(taskId);
      } catch (error) {
        // Error manejado en el contexto
      }
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      await completeTask(taskId);
    } catch (error) {
      // Error manejado en el contexto
    }
  };

  const handlePriorityChange = async (taskId: string, priority: string) => {
    try {
      await changeTaskPriority(taskId, priority);
    } catch (error) {
      // Error manejado en el contexto
    }
  };

  const handleSearch = () => {
    const newFilters = {
      ...filters,
      search: searchTerm || undefined,
      status: statusFilter || undefined,
      priority: priorityFilter || undefined
    };
    setFilters(newFilters);
    fetchTasks(1, newFilters);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setPriorityFilter('');
    const clearedFilters = {};
    setFilters(clearedFilters);
    fetchTasks(1, clearedFilters);
  };

  const handlePageChange = (page: number) => {
    fetchTasks(page, filters);
  };

  const getStatusCount = (status: string) => {
    return tasks.filter(task => task.status === status).length;
  };

  const getPriorityCount = (priority: string) => {
    return tasks.filter(task => task.priority === priority).length;
  };

  return (
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <h2 className="fw-bold mb-0">Mis Tareas</h2>
            <Button
              variant="primary"
              onClick={() => setShowTaskForm(true)}
              className="d-flex align-items-center"
            >
              <Plus className="me-2" size={20} />
              Nueva Tarea
            </Button>
          </div>
        </Col>
      </Row>

      {error && (
        <Row className="mb-4">
          <Col>
            <Alert variant="danger" dismissible onClose={clearError}>
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      {/* Filtros */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Body>
              <Row className="align-items-end">
                <Col md={4}>
                  <Form.Label>Buscar</Form.Label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <Search size={16} />
                    </span>
                    <Form.Control
                      type="text"
                      placeholder="Buscar tareas..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                </Col>
                
                <Col md={2}>
                  <Form.Label>Estado</Form.Label>
                  <Form.Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="">Todos</option>
                    <option value="pending">Pendiente</option>
                    <option value="in_progress">En Progreso</option>
                    <option value="completed">Completada</option>
                    <option value="cancelled">Cancelada</option>
                  </Form.Select>
                </Col>
                
                <Col md={2}>
                  <Form.Label>Prioridad</Form.Label>
                  <Form.Select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                  >
                    <option value="">Todas</option>
                    <option value="low">Baja</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                    <option value="urgent">Urgente</option>
                  </Form.Select>
                </Col>
                
                <Col md={4} className="d-flex gap-2">
                  <Button variant="outline-primary" onClick={handleSearch}>
                    <Filter className="me-1" size={16} />
                    Filtrar
                  </Button>
                  <Button variant="outline-secondary" onClick={handleClearFilters}>
                    <X className="me-1" size={16} />
                    Limpiar
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Resumen de filtros */}
      <Row className="mb-3">
        <Col>
          <div className="d-flex flex-wrap gap-2">
            <Badge bg="info" className="d-flex align-items-center">
              Total: {pagination.totalTasks}
            </Badge>
            <Badge bg="success" className="d-flex align-items-center">
              Completadas: {getStatusCount('completed')}
            </Badge>
            <Badge bg="warning" className="d-flex align-items-center">
              En Progreso: {getStatusCount('in_progress')}
            </Badge>
            <Badge bg="secondary" className="d-flex align-items-center">
              Pendientes: {getStatusCount('pending')}
            </Badge>
            <Badge bg="danger" className="d-flex align-items-center">
              Vencidas: {tasks.filter(t => t.isOverdue).length}
            </Badge>
          </div>
        </Col>
      </Row>

      {/* Lista de tareas */}
      {loading ? (
        <Row>
          <Col>
            <div className="d-flex justify-content-center align-items-center" style={{ height: '200px' }}>
              <div className="text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2">Cargando tareas...</p>
              </div>
            </div>
          </Col>
        </Row>
      ) : tasks.length === 0 ? (
        <Row>
          <Col>
            <Card className="text-center py-5">
              <Card.Body>
                <h5 className="text-muted">No hay tareas</h5>
                <p className="text-muted">
                  {Object.keys(filters).length > 0 
                    ? 'No se encontraron tareas con los filtros aplicados.'
                    : 'Crea tu primera tarea para comenzar a organizarte.'
                  }
                </p>
                <Button variant="primary" onClick={() => setShowTaskForm(true)}>
                  <Plus className="me-2" size={20} />
                  Crear Primera Tarea
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : (
        <>
          <Row>
            {tasks.map((task) => (
              <Col key={task.id} lg={6} xl={4} className="mb-3">
                <TaskCard
                  task={task}
                  onEdit={setEditingTask}
                  onDelete={handleDeleteTask}
                  onComplete={handleCompleteTask}
                  onPriorityChange={handlePriorityChange}
                />
              </Col>
            ))}
          </Row>

          {/* Paginación */}
          {pagination.totalPages > 1 && (
            <Row className="mt-4">
              <Col>
                <div className="d-flex justify-content-center">
                  <Pagination>
                    <Pagination.Prev
                      disabled={!pagination.hasPrev}
                      onClick={() => handlePageChange(pagination.currentPage - 1)}
                    />
                    
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                      <Pagination.Item
                        key={page}
                        active={page === pagination.currentPage}
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </Pagination.Item>
                    ))}
                    
                    <Pagination.Next
                      disabled={!pagination.hasNext}
                      onClick={() => handlePageChange(pagination.currentPage + 1)}
                    />
                  </Pagination>
                </div>
              </Col>
            </Row>
          )}
        </>
      )}

      {/* Formulario de tarea */}
      <TaskForm
        show={showTaskForm}
        onHide={() => setShowTaskForm(false)}
        onSubmit={handleCreateTask}
        loading={loading}
      />

      <TaskForm
        show={!!editingTask}
        onHide={() => setEditingTask(null)}
        onSubmit={handleUpdateTask}
        task={editingTask}
        loading={loading}
      />
    </Container>
  );
};

export default Tasks;

import React, { useEffect } from 'react';
import { Container, Row, Col, Card, Alert, Spinner } from 'react-bootstrap';
import { useTasks } from '../contexts/TaskContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  CheckSquare, 
  Clock, 
  AlertTriangle, 
  TrendingUp,
  Calendar,
  BarChart3
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { 
    stats, 
    upcomingTasks, 
    overdueTasks, 
    loading, 
    error, 
    fetchStats, 
    fetchUpcomingTasks, 
    fetchOverdueTasks 
  } = useTasks();

  useEffect(() => {
    fetchStats();
    fetchUpcomingTasks();
    fetchOverdueTasks();
  }, [fetchStats, fetchUpcomingTasks, fetchOverdueTasks]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'danger';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'success';
      default: return 'secondary';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'Urgente';
      case 'high': return 'Alta';
      case 'medium': return 'Media';
      case 'low': return 'Baja';
      default: return priority;
    }
  };

  if (loading) {
    return (
      <Container className="py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-2">Cargando dashboard...</p>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <h2 className="fw-bold">
            ¡Hola, {user?.name}! 👋
          </h2>
          <p className="text-muted">Aquí tienes un resumen de tus tareas</p>
        </Col>
      </Row>

      {error && (
        <Row className="mb-4">
          <Col>
            <Alert variant="danger">
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      {/* Estadísticas */}
      {stats && (
        <Row className="mb-4">
          <Col md={3} className="mb-3">
            <Card className="h-100 border-0 shadow-sm">
              <Card.Body className="text-center">
                <CheckSquare size={32} className="text-primary mb-2" />
                <h4 className="fw-bold">{stats.total}</h4>
                <p className="text-muted mb-0">Total Tareas</p>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={3} className="mb-3">
            <Card className="h-100 border-0 shadow-sm">
              <Card.Body className="text-center">
                <TrendingUp size={32} className="text-success mb-2" />
                <h4 className="fw-bold">{stats.completed}</h4>
                <p className="text-muted mb-0">Completadas</p>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={3} className="mb-3">
            <Card className="h-100 border-0 shadow-sm">
              <Card.Body className="text-center">
                <Clock size={32} className="text-warning mb-2" />
                <h4 className="fw-bold">{stats.pending + stats.inProgress}</h4>
                <p className="text-muted mb-0">En Progreso</p>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={3} className="mb-3">
            <Card className="h-100 border-0 shadow-sm">
              <Card.Body className="text-center">
                <BarChart3 size={32} className="text-info mb-2" />
                <h4 className="fw-bold">{stats.completionRate}%</h4>
                <p className="text-muted mb-0">Progreso</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      <Row>
        {/* Tareas Vencidas */}
        <Col lg={6} className="mb-4">
          <Card className="h-100">
            <Card.Header className="bg-danger text-white d-flex align-items-center">
              <AlertTriangle className="me-2" size={20} />
              <h5 className="mb-0">Tareas Vencidas ({overdueTasks.length})</h5>
            </Card.Header>
            <Card.Body>
              {overdueTasks.length === 0 ? (
                <p className="text-muted text-center py-3">
                  ¡Excelente! No tienes tareas vencidas.
                </p>
              ) : (
                <div className="overflow-auto" style={{ maxHeight: '300px' }}>
                  {overdueTasks.map((task) => (
                    <div key={task.id} className="border-bottom py-2">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h6 className="mb-1">{task.title}</h6>
                          <small className="text-muted">
                            Vencía: {formatDate(task.dueDate!)}
                          </small>
                        </div>
                        <span className={`badge bg-${getPriorityColor(task.priority)}`}>
                          {getPriorityText(task.priority)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Tareas Próximas */}
        <Col lg={6} className="mb-4">
          <Card className="h-100">
            <Card.Header className="bg-warning text-dark d-flex align-items-center">
              <Calendar className="me-2" size={20} />
              <h5 className="mb-0">Próximas a Vencer ({upcomingTasks.length})</h5>
            </Card.Header>
            <Card.Body>
              {upcomingTasks.length === 0 ? (
                <p className="text-muted text-center py-3">
                  No tienes tareas próximas a vencer.
                </p>
              ) : (
                <div className="overflow-auto" style={{ maxHeight: '300px' }}>
                  {upcomingTasks.map((task) => (
                    <div key={task.id} className="border-bottom py-2">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h6 className="mb-1">{task.title}</h6>
                          <small className="text-muted">
                            Vence: {formatDate(task.dueDate!)}
                            {task.daysUntilDue && (
                              <span className="ms-2">
                                ({task.daysUntilDue} días)
                              </span>
                            )}
                          </small>
                        </div>
                        <span className={`badge bg-${getPriorityColor(task.priority)}`}>
                          {getPriorityText(task.priority)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Resumen de Estado */}
      {stats && (
        <Row>
          <Col>
            <Card>
              <Card.Header>
                <h5 className="mb-0">Resumen de Estado</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={3} className="text-center">
                    <div className="p-3">
                      <div className="text-success fw-bold fs-4">{stats.completed}</div>
                      <small className="text-muted">Completadas</small>
                    </div>
                  </Col>
                  <Col md={3} className="text-center">
                    <div className="p-3">
                      <div className="text-warning fw-bold fs-4">{stats.inProgress}</div>
                      <small className="text-muted">En Progreso</small>
                    </div>
                  </Col>
                  <Col md={3} className="text-center">
                    <div className="p-3">
                      <div className="text-secondary fw-bold fs-4">{stats.pending}</div>
                      <small className="text-muted">Pendientes</small>
                    </div>
                  </Col>
                  <Col md={3} className="text-center">
                    <div className="p-3">
                      <div className="text-danger fw-bold fs-4">{stats.overdue}</div>
                      <small className="text-muted">Vencidas</small>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default Dashboard;

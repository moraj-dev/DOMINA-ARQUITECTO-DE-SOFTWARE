import React from 'react';
import { Card, Badge, Button, Dropdown } from 'react-bootstrap';
import { Task } from '../contexts/TaskContext';
import { 
  Calendar, 
  Flag, 
  MoreVertical, 
  CheckCircle, 
  Clock, 
  XCircle,
  Edit,
  Trash2
} from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onComplete: (taskId: string) => void;
  onPriorityChange: (taskId: string, priority: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onComplete,
  onPriorityChange
}) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'danger';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'success';
      default: return 'secondary';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'warning';
      case 'cancelled': return 'danger';
      case 'pending': return 'secondary';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle size={16} />;
      case 'in_progress': return <Clock size={16} />;
      case 'cancelled': return <XCircle size={16} />;
      case 'pending': return <Clock size={16} />;
      default: return <Clock size={16} />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Completada';
      case 'in_progress': return 'En Progreso';
      case 'cancelled': return 'Cancelada';
      case 'pending': return 'Pendiente';
      default: return status;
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

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const isOverdue = task.isOverdue && task.status !== 'completed';
  const isUpcoming = task.daysUntilDue && task.daysUntilDue <= 7 && task.daysUntilDue > 0;

  return (
    <Card 
      className={`task-card mb-3 priority-${task.priority} ${
        isOverdue ? 'overdue' : isUpcoming ? 'upcoming' : ''
      }`}
    >
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h6 className="card-title mb-0">{task.title}</h6>
          <Dropdown>
            <Dropdown.Toggle variant="outline-secondary" size="sm" className="p-1">
              <MoreVertical size={16} />
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item onClick={() => onEdit(task)}>
                <Edit className="me-2" size={16} />
                Editar
              </Dropdown.Item>
              {task.status !== 'completed' && (
                <Dropdown.Item onClick={() => onComplete(task.id)}>
                  <CheckCircle className="me-2" size={16} />
                  Completar
                </Dropdown.Item>
              )}
              <Dropdown.Divider />
              <Dropdown.Item 
                onClick={() => onDelete(task.id)}
                className="text-danger"
              >
                <Trash2 className="me-2" size={16} />
                Eliminar
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>

        {task.description && (
          <p className="card-text text-muted small mb-2">{task.description}</p>
        )}

        <div className="d-flex flex-wrap gap-2 mb-2">
          <Badge bg={getStatusColor(task.status)} className="d-flex align-items-center">
            {getStatusIcon(task.status)}
            <span className="ms-1">{getStatusText(task.status)}</span>
          </Badge>
          
          <Badge bg={getPriorityColor(task.priority)} className="d-flex align-items-center">
            <Flag size={12} />
            <span className="ms-1">{getPriorityText(task.priority)}</span>
          </Badge>
        </div>

        {task.tags && task.tags.length > 0 && (
          <div className="mb-2">
            {task.tags.map((tag, index) => (
              <Badge key={index} bg="light" text="dark" className="me-1">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {task.dueDate && (
          <div className="d-flex align-items-center text-muted small">
            <Calendar size={14} className="me-1" />
            <span>
              Vence: {formatDate(task.dueDate)}
              {isOverdue && <span className="text-danger ms-1">(Vencida)</span>}
              {isUpcoming && <span className="text-warning ms-1">(Próxima)</span>}
            </span>
          </div>
        )}

        {task.completedAt && (
          <div className="d-flex align-items-center text-success small mt-1">
            <CheckCircle size={14} className="me-1" />
            <span>Completada: {formatDate(task.completedAt)}</span>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default TaskCard;

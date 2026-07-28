import { MaterialSymbolsIconsNames } from '/imports/ui/components/sysIcon/materialSymbolsIcons';
import { ToDoStatusValues, ToDoPriorityValues } from '../../api/toDosSch';

export interface IStatusConfig {
    label: string;
    color: 'default' | 'warning' | 'success';
    icon: MaterialSymbolsIconsNames;
}

export interface IPriorityConfig {
    label: string;
    color: 'default' | 'error' | 'warning';
}

export const statusConfig: Record<string, IStatusConfig> = {
    [ToDoStatusValues.NAO_CONCLUIDA]: { label: 'Não concluída', color: 'default', icon: 'description'      },
    [ToDoStatusValues.EM_ANDAMENTO]:  { label: 'Em andamento',  color: 'warning', icon: 'historyToggleOff' },
    [ToDoStatusValues.CONCLUIDA]:     { label: 'Concluída',      color: 'success', icon: 'checkCircle'     },
};

export const priorityConfig: Record<string, IPriorityConfig> = {
    [ToDoPriorityValues.BAIXA]: { label: 'Baixa', color: 'default' },
    [ToDoPriorityValues.MEDIA]: { label: 'Média', color: 'warning' },
    [ToDoPriorityValues.ALTA]:  { label: 'Alta',  color: 'error'   },
};

export const formatDate = (date: Date | string | null | undefined): string => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
};

export const resolveStatus = (toDo: { status?: string; completed?: boolean }) =>
    toDo.status ?? (toDo.completed ? ToDoStatusValues.CONCLUIDA : ToDoStatusValues.NAO_CONCLUIDA);
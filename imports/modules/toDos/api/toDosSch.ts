import { IDoc } from '../../../typings/IDoc';
import { ISchema } from '../../../typings/ISchema';
// endregion

export const ToDoStatusValues = {
    NAO_CONCLUIDA: 'Não Concluída',
    EM_ANDAMENTO:  'Em Andamento',
    CONCLUIDA:     'Concluída',
} as const;

export const ToDoPriorityValues = {
    BAIXA: 'Baixa',
    MEDIA: 'Média',
    ALTA:  'Alta',
} as const;

export type ToDoStatus = typeof ToDoStatusValues[keyof typeof ToDoStatusValues];
export type ToDoPriority = typeof ToDoPriorityValues[keyof typeof ToDoPriorityValues];

export const toDosSch: ISchema<IToDos> = {
    title: {
        type: String,
        label: 'Título',
        defaultValue: '',
        optional: false
    },
    description: {
        type: String,
        label: 'Descrição',
        defaultValue: '',
        optional: false
    },
    priority: {
        type: String,
        label: 'Prioridade',
        defaultValue: ToDoPriorityValues.BAIXA,
        optional: true,
        options: () => [
            { value: ToDoPriorityValues.BAIXA, label: "Baixa" },
            { value: ToDoPriorityValues.MEDIA, label: "Média" },
            { value: ToDoPriorityValues.ALTA, label: "Alta" },
        ]
    },
    status: {
        type: String,
        label: 'Status',
        defaultValue: ToDoStatusValues.NAO_CONCLUIDA,
        optional: true,
        options: () => [
            { value: ToDoStatusValues.NAO_CONCLUIDA, label: "Não Concluída" },
            { value: ToDoStatusValues.EM_ANDAMENTO, label: "Em Andamento" },
            { value: ToDoStatusValues.CONCLUIDA, label: "Concluída" },
        ]
    },
    isPersonal:{
        type: Boolean,
        label: 'Tarefa Pessoal',
        defaultValue: false,
        optional: true
    },
    completed: {
        type: Boolean,
        label: 'Concluída',
        defaultValue: false,
        optional: true
    },
    completedAt: {
        type: Date,
        label: 'Concluída em',
        defaultValue: null,
        optional: true
    }
};

export interface IToDos extends IDoc {
    title: string;
    description?: string;
    priority?: ToDoPriority;
    status?: ToDoStatus;
    isPersonal?: boolean;
    completed: boolean;
    completedAt: Date | null;
    // Campo derivado: nunca é persistido na coleção toDos.
    // É calculado em tempo de publicação (toDosList) a partir de createdby.
    createdByName?: string;
}
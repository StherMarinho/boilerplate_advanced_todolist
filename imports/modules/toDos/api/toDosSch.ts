import { IDoc } from '../../../typings/IDoc';
import { ISchema } from '../../../typings/ISchema';
// endregion

export type ToDoStatus = "nao_concluida" | "em_andamento" | "concluida";
export type ToDoPriority = "baixa" | "media" | "alta";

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
        defaultValue: "baixa",
        optional: true,
        options: () => [
            { value: "baixa", label: "Baixa" },
            { value: "media", label: "Média" },
            { value: "alta", label: "Alta" },
        ]
    },
    status: {
        type: String,
        label: 'Status',
        defaultValue: 'nao_concluida',
        optional: true,
        options: () => [
            { value: "nao_concluida", label: "Não Concluída" },
            { value: "em_andamento", label: "Em Andamento" },
            { value: "concluida", label: "Concluída" },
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
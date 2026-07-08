// region Imports
import { Recurso } from '../config/recursos';
import { toDosSch, IToDos, ToDoStatus } from './toDosSch';
import { userprofileServerApi } from '../../../modules/userprofile/api/userProfileServerApi';
import { ProductServerBase } from '../../../api/productServerBase';
// endregion

// Helper reutilizado pelas duas transformed publications
const transformWithCreatedByName = async (doc: IToDos) => {
    try {
        const userProfileDoc = doc.createdby
            ? await userprofileServerApi.getCollectionInstance().findOneAsync({ _id: doc.createdby })
            : null;
        const createdByName =
            userProfileDoc?.username ?? userProfileDoc?.name ?? 'Usuário desconhecido';
        return { ...doc, createdByName };
    } catch (e) {
        console.error('Erro ao transformar documento:', e);
        return { ...doc, createdByName: 'Usuário desconhecido' };
    }
};

class ToDosServerApi extends ProductServerBase<IToDos> {
    constructor() {
        super('toDos', toDosSch, {
            resources: Recurso
        });

        // Publicação principal da lista (com filtro e sort do cliente)
        this.addTransformedPublication(
            'toDosList',
            (filter = {}, options: { sort?: Record<string, 1 | -1> } = {}) => {
                return this.defaultListCollectionPublication(filter, {
                    sort: options?.sort,
                    projection: {
                        title: 1,
                        description: 1,
                        priority: 1,
                        status: 1,
                        completed: 1,
                        completedAt: 1,
                        createdat: 1,
                        createdby: 1
                    }
                });
            },
            transformWithCreatedByName
        );

        // Detalhe de uma tarefa específica
        this.addPublication('toDosDetail', (filter = {}) => {
            return this.defaultDetailCollectionPublication(filter, {
                projection: {
                    title: 1,
                    description: 1,
                    priority: 1,
                    status: 1,
                    completed: 1,
                    completedAt: 1,
                    createdat: 1,
                    createdby: 1
                }
            });
        });

        // BMR-02: últimas 5 tarefas para a Home — filtro feito no servidor
        // Ordena por lastupdate (não createdat) para incluir tarefas editadas
        // O filtro e o limite são feitos aqui no servidor, conforme exigido
        this.addTransformedPublication(
            'recentToDos',
            () => {
                return this.defaultListCollectionPublication(
                    {},
                    {
                        sort: { lastupdate: -1 },
                        limit: 5,
                        projection: {
                            title: 1,
                            status: 1,
                            completed: 1,
                            lastupdate: 1,
                            createdat: 1,
                            createdby: 1
                        }
                    }
                );
            },
            transformWithCreatedByName
        );

        this.registerMethod('toggleStatus', this.toggleStatus.bind(this));
    }

    private async toggleStatus({ docId, currentStatus }: { docId: string; currentStatus?: ToDoStatus }) {
        try {
            const isCurrentlyDone = currentStatus === 'concluida';
            const newStatus: ToDoStatus = isCurrentlyDone ? 'nao_concluida' : 'concluida';
            const newCompleted = newStatus === 'concluida';

            await this.getCollectionInstance().updateAsync(
                { _id: docId },
                {
                    $set: {
                        status: newStatus,
                        completed: newCompleted,
                        completedAt: newCompleted ? new Date() : null
                    }
                }
            );

            return {
                success: true,
                message: newCompleted
                    ? 'Tarefa marcada como concluída!'
                    : 'Tarefa marcada como não concluída!'
            };
        } catch (e: any) {
            return {
                success: false,
                message: `Erro ao atualizar tarefa: ${e.message}`
            };
        }
    }
}

export const toDosServerApi = new ToDosServerApi();
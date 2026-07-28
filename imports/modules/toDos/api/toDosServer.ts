// region Imports
import { Meteor } from 'meteor/meteor';
import { Recurso } from '../config/recursos';
import { toDosSch, IToDos, ToDoStatus, ToDoStatusValues } from './toDosSch';
import { userprofileServerApi } from '../../../modules/userprofile/api/userProfileServerApi';
import { ProductServerBase } from '../../../api/productServerBase';
import { getUserServer } from '../../../modules/userprofile/api/userProfileServerApi';
import { IContext } from '/imports/typings/IContext';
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
        // Tarefas NÃO concluídas do usuário (com paginação)
        this.addTransformedPublication(
            'toDosListPending',
            async (
                filter: { searchText?: string } = {},
                options: { sort?: Record<string, 1 | -1>; limit?: number; skip?: number } = {}
            ) => {
                const user = await getUserServer();
                const userId = user?._id;
                if (!userId) return this.collectionInstance.find({ _id: 'none' });

                const isCounterCall = (options?.limit ?? 0) > 100;

                // Monta o filtro de texto no servidor — $regex não trafega bem via DDP
                const textFilter = filter.searchText?.trim()
                    ? { description: { $regex: filter.searchText.trim(), $options: 'i' } }
                    : {};

                return this.defaultListCollectionPublication(
                    { ...textFilter, createdby: userId, status: { $ne: ToDoStatusValues.CONCLUIDA } },
                    {
                        sort: options?.sort ?? { createdat: -1 },
                        limit: options?.limit ?? 4,
                        ...(!isCounterCall && options?.skip !== undefined ? { skip: options.skip } : {}),
                        projection: {
                            title: 1, description: 1, priority: 1,
                            status: 1, isPersonal: 1, completed: 1,
                            completedAt: 1, createdat: 1, createdby: 1
                        }
                    }
                );
            },
            transformWithCreatedByName
        );

        // Concluídas 
        this.addTransformedPublication(
            'toDosListDone',
            async (
                filter: { searchText?: string } = {},
                options: { sort?: Record<string, 1 | -1>; limit?: number; skip?: number } = {}
            ) => {
                const user = await getUserServer();
                const userId = user?._id;
                if (!userId) return this.collectionInstance.find({ _id: 'none' });

                const isCounterCall = (options?.limit ?? 0) > 100;

                const textFilter = filter.searchText?.trim()
                    ? { description: { $regex: filter.searchText.trim(), $options: 'i' } }
                    : {};

                return this.defaultListCollectionPublication(
                    { ...textFilter, createdby: userId, status: ToDoStatusValues.CONCLUIDA },
                    {
                        sort: options?.sort ?? { completedAt: -1 },
                        limit: options?.limit ?? 4,
                        ...(!isCounterCall && options?.skip !== undefined ? { skip: options.skip } : {}),
                        projection: {
                            title: 1, description: 1, priority: 1,
                            status: 1, isPersonal: 1, completed: 1,
                            completedAt: 1, createdat: 1, createdby: 1
                        }
                    }
                );
            },
            transformWithCreatedByName
        );

        // Publicação tarefas do time
        this.addTransformedPublication(
            'toDosTeamPending',
            async (
                filter: { searchText?: string } = {},
                options: { sort?: Record<string, 1 | -1>; limit?: number; skip?: number } = {}
            ) => {
                const user = await getUserServer();
                if (!user?._id) return this.collectionInstance.find({ _id: 'none' });

                const textFilter = filter.searchText?.trim()
                    ? { description: { $regex: filter.searchText.trim(), $options: 'i' } }
                    : {};

                return this.defaultListCollectionPublication(
                    { ...textFilter, isPersonal: { $ne: true }, status: { $ne: ToDoStatusValues.CONCLUIDA } },
                    {
                        sort: options?.sort ?? { createdat: -1 },
                        limit: options?.limit ?? 4,
                        ...(options?.skip !== undefined ? { skip: options.skip } : {}),
                        projection: {
                            title: 1, description: 1, priority: 1,
                            status: 1, isPersonal: 1, completed: 1,
                            completedAt: 1, createdat: 1, createdby: 1
                        }
                    }
                );
            },
            transformWithCreatedByName
        );

        this.addTransformedPublication(
            'toDosTeamDone',
            async (
                filter: { searchText?: string } = {},
                options: { sort?: Record<string, 1 | -1>; limit?: number; skip?: number } = {}
            ) => {
                const user = await getUserServer();
                if (!user?._id) return this.collectionInstance.find({ _id: 'none' });

                const textFilter = filter.searchText?.trim()
                    ? { description: { $regex: filter.searchText.trim(), $options: 'i' } }
                    : {};

                return this.defaultListCollectionPublication(
                    { ...textFilter, isPersonal: { $ne: true }, status: ToDoStatusValues.CONCLUIDA },
                    {
                        sort: options?.sort ?? { completedAt: -1 },
                        limit: options?.limit ?? 4,
                        ...(options?.skip !== undefined ? { skip: options.skip } : {}),
                        projection: {
                            title: 1, description: 1, priority: 1,
                            status: 1, isPersonal: 1, completed: 1,
                            completedAt: 1, createdat: 1, createdby: 1
                        }
                    }
                );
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
            async () => {
                const user = await getUserServer();
                const userId = user?._id;

                const visibilityFilter = userId
                    ? { $or: [{ isPersonal: { $ne: true } }, { createdby: userId }] }
                    : { isPersonal: { $ne: true } };

                return this.defaultListCollectionPublication(
                    visibilityFilter,
                    {
                        sort: { lastupdate: -1 },
                        limit: 5,
                        projection: {
                            title: 1,
                            status: 1,
                            isPersonal: 1,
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
        this.registerMethod('countPending', this.countPending.bind(this));
        this.registerMethod('countDone', this.countDone.bind(this));
        this.registerMethod('countTeamPending', this.countTeamPending.bind(this));
        this.registerMethod('countTeamDone', this.countTeamDone.bind(this));
    }
    
    private async countPending(filter: { searchText?: string } = {}, context: IContext) {
        const userId = context.user?._id;
        if (!userId) return 0;

        const textFilter = filter.searchText?.trim()
            ? { description: { $regex: filter.searchText.trim(), $options: 'i' } }
            : {};

        return await this.getCollectionInstance().find({
            ...textFilter,
            createdby: userId,
            status: { $ne: ToDoStatusValues.CONCLUIDA }
        }).countAsync();
    }

    private async countDone(filter: { searchText?: string } = {}, context: IContext) {
        const userId = context.user?._id;
        if (!userId) return 0;

        const textFilter = filter.searchText?.trim()
            ? { description: { $regex: filter.searchText.trim(), $options: 'i' } }
            : {};

        return await this.getCollectionInstance().find({
            ...textFilter,
            createdby: userId,
            status: ToDoStatusValues.CONCLUIDA
        }).countAsync();
    }

    private async countTeamPending(filter: { searchText?: string } = {}, context: IContext) {
        if (!context.user?._id) return 0;
        const textFilter = filter.searchText?.trim()
            ? { description: { $regex: filter.searchText.trim(), $options: 'i' } }
            : {};
        return await this.getCollectionInstance().find({
            ...textFilter,
            isPersonal: { $ne: true },
            status: { $ne: ToDoStatusValues.CONCLUIDA }
        }).countAsync();
    }

    private async countTeamDone(filter: { searchText?: string } = {}, context: IContext) {
        if (!context.user?._id) return 0;
        const textFilter = filter.searchText?.trim()
            ? { description: { $regex: filter.searchText.trim(), $options: 'i' } }
            : {};
        return await this.getCollectionInstance().find({
            ...textFilter,
            isPersonal: { $ne: true },
            status: ToDoStatusValues.CONCLUIDA
        }).countAsync();
    }

    //BMR-04: apenas o criador pode editar
    async beforeUpdate(docObj: IToDos, context: any) {
        const existing = await this.getCollectionInstance().findOneAsync({ _id: docObj._id });
        if (existing && existing.createdby !== context.user?._id) {
            throw new Meteor.Error(
                'acesso-negado',
                'Apenas o criador desta tarefa pode editá-la.'
            );
        }
        return super.beforeUpdate(docObj, context);
    }

    //BMR-04: apenas o criador pode excluir
    async beforeRemove(docObj: IToDos, context: any) {
        const existing = await this.getCollectionInstance().findOneAsync({ _id: docObj._id });
        if (existing && existing.createdby !== context.user?._id) {
            throw new Meteor.Error(
                'acesso-negado',
                'Apenas o criador desta tarefa pode excluí-la.'
            );
        }
        return super.beforeRemove(docObj, context);
    }

    //Toggle de status via método customizado
    private async toggleStatus({ docId, currentStatus }: { docId: string; currentStatus?: ToDoStatus }) {
        const user = await getUserServer();
        const existing = await this.getCollectionInstance().findOneAsync({ _id: docId });
        
        if(existing && existing.createdby !== user?._id){
            throw new Meteor.Error(
                'acesso-negado',
                'Apenas o criador desta tarefa pode alterá-la'
            );
        }
        try {
            const isCurrentlyDone = currentStatus === ToDoStatusValues.CONCLUIDA;
            const newStatus: ToDoStatus = isCurrentlyDone 
                ? ToDoStatusValues.NAO_CONCLUIDA 
                : ToDoStatusValues.CONCLUIDA;
            const newCompleted = newStatus === ToDoStatusValues.CONCLUIDA;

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
import React, { useCallback, useContext, useMemo } from 'react';
import { nanoid } from 'nanoid';
import { useNavigate } from 'react-router-dom';
import { useTracker } from 'meteor/react-meteor-data';
import { IToDos } from '../../api/toDosSch';
import { toDosApi } from '../../api/toDosApi';
import ToDosListView from './toDosListView';
import AppLayoutContext, { IAppLayoutContext } from '/imports/app/appLayoutProvider/appLayoutContext';

const PAGESIZE = 4;

interface IInitialConfig {
    sortProperties: { field: string; sortAscending: boolean };
    filter: Object;
    page: number;
}

export interface IToDosListControllerContext {
    onAddButtonClick: () => void;
    onDeleteButtonClick: (doc: IToDos) => void;
    onToggleStatus: (doc: IToDos) => void;
    toDosList: IToDos[];
    loading: boolean;
    onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    //paginação
    page: number;
    totalCount: number;
    pageSize: number;
    onPageChange: (newPage: number) => void;
}

export const ToDosListControllerContext = React.createContext<IToDosListControllerContext>(
    {} as IToDosListControllerContext
);

const initialConfig: IInitialConfig = {
    sortProperties: { field: 'createdat', sortAscending: false },
    filter: {},
    page: 1
};

const ToDosListController = () => {
    const [config, setConfig] = React.useState<IInitialConfig>(initialConfig);
    const navigate = useNavigate();
    const sysLayoutContext = useContext<IAppLayoutContext>(AppLayoutContext);

    const { sortProperties, filter, page } = config;
    const sort = {
        [sortProperties.field]: sortProperties.sortAscending ? 1 : -1
    };
    // BMR-08: SKIP e LIMIT passados para o servidor via options da publicação
    const skip = (page - 1) * PAGESIZE;
    const { loading, toDosList, totalCount} = useTracker(() => {
        // Publicação com paginação no servidor: SKIP e LIMIT são enviados aqui
        const subHandle = toDosApi.subscribe('toDosList', filter, {
            sort,
            limit: PAGESIZE,
            skip
        });
        // Subscrição separada para o contador total (sem limit/skip)
        const countHandle = toDosApi.subscribe('CountToDosList',filter);
        const toDosList = subHandle?.ready()
            ? toDosApi.find(filter, {
                sort,
                limit: PAGESIZE,
                skip
            }).fetch()
            : [];
        // Contador vem da coleção de counts do Boilerplate
        const countDoc = toDosApi.counts?.find({
            _id: 'toDosListTotal'
        })?.fetch()?.[0];
        const totalCount = countDoc?.count ?? toDosList.length;

        return {
            toDosList,
            loading: !!subHandle && !subHandle.ready(),
            totalCount
        };
    }, [config]);

    /*const { loading, toDosList } = useTracker(() => {
        const subHandle = toDosApi.subscribe('toDosList', filter, { sort });
        const toDosList = subHandle?.ready()
            ? toDosApi.find(filter, { sort }).fetch()
            : [];

        return {
            toDosList,
            loading: !!subHandle && !subHandle.ready()
        };
    }, [config]);*/

    const onAddButtonClick = useCallback(() => {
        const newDocumentId = nanoid();
        navigate(`/toDos/create/${newDocumentId}`);
    }, []);

    const onDeleteButtonClick = useCallback((doc: IToDos) => {
        toDosApi.remove(doc, (err: any, result: any) => {
            if (err) {
                sysLayoutContext.showNotification({
                    message: err.reason ?? 'Erro ao excluir tarefa.',
                    type: 'error'
                });
                return;
            }
            sysLayoutContext.showNotification({
                message: result?.message ?? 'Tarefa excluída com sucesso!'
            });
        });
    }, []);

    const onToggleStatus = useCallback((doc: IToDos) => {
        toDosApi.callMethod(
            'toggleStatus',
            { docId: doc._id, currentStatus: doc.status },
            (err: any, result: any) => {
                if (err) {
                    sysLayoutContext.showNotification({
                        message: err.reason ?? 'Erro ao atualizar tarefa.',
                        type: 'error'
                    });
                    return;
                }
                sysLayoutContext.showNotification({
                    message: result?.message ?? 'Tarefa atualizada com sucesso!'
                });
            }
        );
    }, []);

    const onSearchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = event.target;
        const delayedSearch = setTimeout(() => {
            setConfig((prev) => ({
                ...prev,
                page: 1, //volta para 1 quando pesquisa
                filter: {
                    ...prev.filter,
                    description: { $regex: value.trim(), $options: 'i' }
                }
            }));
        }, 1000);
        return () => clearTimeout(delayedSearch);
    }, []);

    const onPageChange = useCallback((newPage: number) => {
        setConfig((prev) => ({
            ...prev,
            page: newPage
        }));
    }, []);

    const providerValues: IToDosListControllerContext = useMemo(
        () => ({
            onAddButtonClick,
            onDeleteButtonClick,
            onToggleStatus,
            toDosList,
            loading,
            onSearchChange,
            page,
            totalCount,
            pageSize: PAGESIZE,
            onPageChange
        }),
        [toDosList, loading, page, totalCount]
    );

    return (
        <ToDosListControllerContext.Provider value={providerValues}>
            <ToDosListView />
        </ToDosListControllerContext.Provider>
    );
};

export default ToDosListController;
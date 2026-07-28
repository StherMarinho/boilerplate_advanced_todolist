import React, { useCallback, useContext, useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTracker } from 'meteor/react-meteor-data';
import { IToDos, ToDoStatusValues } from '../../api/toDosSch';
import { toDosApi } from '../../api/toDosApi';
import ToDosTeamView from './toDosTeamView';
import AppLayoutContext, { IAppLayoutContext } from '/imports/app/appLayoutProvider/appLayoutContext';
import AuthContext, { IAuthContext } from '/imports/app/authProvider/authContext';

const PAGESIZE = 4;

export interface IToDosTeamControllerContext {
    onDeleteButtonClick: (doc: IToDos) => void;
    onToggleStatus: (doc: IToDos) => void;
    pendingList: IToDos[];
    pendingTotal: number;
    pendingPage: number;
    onPendingPageChange: (p: number) => void;
    doneList: IToDos[];
    doneTotal: number;
    donePage: number;
    onDonePageChange: (p: number) => void;
    loading: boolean;
    pageSize: number;
    onSearchChange: (eventOrValue: React.ChangeEvent<HTMLInputElement> | string) => void;
    currentUserId: string | undefined;
}

export const ToDosTeamControllerContext = React.createContext<IToDosTeamControllerContext>(
    {} as IToDosTeamControllerContext
);

const ToDosTeamController: React.FC = () => {
    const sysLayoutContext = useContext<IAppLayoutContext>(AppLayoutContext);
    const { user } = useContext<IAuthContext>(AuthContext);

    const [searchFilter, setSearchFilter] = React.useState<{ searchText?: string }>({});
    const [pendingPage, setPendingPage]   = React.useState(1);
    const [donePage, setDonePage]         = React.useState(1);
    const [pendingTotal, setPendingTotal] = useState(0);
    const [doneTotal, setDoneTotal]       = useState(0);

    const fetchCounts = useCallback((filter: object) => {
        toDosApi.callMethod('countTeamPending',filter,(err: any, count: number) => {
            if(!err){
                setPendingTotal(count ?? 0);
            }
        });
        toDosApi.callMethod('countTeamDone',filter,(err: any, count: number) =>{
            if(!err){
                setDoneTotal(count ?? 0)
            }
        });
    }, []);

    useEffect(() => {
        fetchCounts(searchFilter);
    },[searchFilter]);

    const { loading, pendingList, doneList } = useTracker(() => {
        const _skipPending = (pendingPage - 1) * PAGESIZE;
        const _skipDone = (donePage - 1) * PAGESIZE;

        const subPending = toDosApi.subscribe('toDosTeamPending',searchFilter,{
            sort: { createdat: -1 }, limit: PAGESIZE, skip: _skipPending
        });
        const subDone = toDosApi.subscribe('toDosTeamDone', searchFilter, {
            sort: { completedAt: -1 }, limit: PAGESIZE, skip: _skipDone
        });

        const allReady = subPending?.ready() && subDone?.ready();

        const pendingList = allReady
            ? toDosApi.find({ status: { $ne: ToDoStatusValues.CONCLUIDA } }, { sort: { createdat: -1 } }).fetch()
            : [];
        const doneList = allReady
            ? toDosApi.find({ status: ToDoStatusValues.CONCLUIDA }, { sort: { completedAt: -1 } }).fetch()
            : [];
        
        return { loading: !allReady, pendingList, doneList };
    }, [searchFilter, pendingPage, donePage]);

    useEffect(() => {
        if(!loading){
            fetchCounts(searchFilter);
        }
    },[loading, searchFilter]);

    const onDeleteButtonClick = useCallback((doc: IToDos) => {
        toDosApi.remove(doc, (err: any, result: any) => {
            if(err){
                sysLayoutContext.showNotification({message: err.reason ?? 'Erro ao excluir tarefa.', type: 'error'});
                return;
            }
            sysLayoutContext.showNotification({message: result?.message ?? 'Tarefa excluída com sucesso!'});
            fetchCounts(searchFilter);
        });
    }, [searchFilter]);

    const onToggleStatus = useCallback((doc: IToDos) => {
            toDosApi.callMethod('toggleStatus', { docId: doc._id, currentStatus: doc.status }, (err: any, result: any) => {
                if (err) {
                    sysLayoutContext.showNotification({ message: err.reason ?? 'Erro ao atualizar tarefa.', type: 'error' });
                    return;
                }
                sysLayoutContext.showNotification({ message: result?.message ?? 'Tarefa atualizada com sucesso!' });
                fetchCounts(searchFilter); // atualiza contagem após toggle
            });
    }, [searchFilter]);

    const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const onSearchChange = useCallback((eventOrValue: React.ChangeEvent<HTMLInputElement> | string) => {
        const value = typeof eventOrValue === 'string'
            ? eventOrValue
            : eventOrValue?.target?.value ?? '';

        if(searchTimerRef.current){
            clearTimeout(searchTimerRef.current);
        }
        searchTimerRef.current = setTimeout(() => {
            setSearchFilter(value.trim() ? {searchText: value.trim() } : {});
            setPendingPage(1);
            setDonePage(1);
        },600);
    }, []);

    const providerValues: IToDosTeamControllerContext = useMemo(() => ({
        onDeleteButtonClick,
        onToggleStatus,
        pendingList,
        pendingTotal,
        pendingPage,
        onPendingPageChange: setPendingPage,
        doneList,
        doneTotal,
        donePage,
        onDonePageChange: setDonePage,
        loading,
        pageSize: PAGESIZE,
        onSearchChange,
        currentUserId: user?._id,
    }), [pendingList, pendingTotal, pendingPage, doneList, doneTotal, donePage, loading, user?._id]);

    return (
        <ToDosTeamControllerContext.Provider value={providerValues}>
            <ToDosTeamView/>
        </ToDosTeamControllerContext.Provider>
    );
};
export default ToDosTeamController;

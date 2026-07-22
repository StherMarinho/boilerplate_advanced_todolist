import React, { useCallback, useContext, useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTracker } from 'meteor/react-meteor-data';
import { IToDos } from '../../api/toDosSch';
import { toDosApi } from '../../api/toDosApi';
import ToDosTeamView from './toDosTeamView';
import AppLayoutContext, { IAppLayoutContext } from '/imports/app/appLayoutProvider/appLayoutContext';
import AuthContext, { IAuthContext } from '/imports/app/authProvider/authContext';

const PAGESIZE = 4;

export interface IToDosTeamControllerContext {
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
            ? toDosApi.find({ status: { $ne: 'concluida' } }, { sort: { createdat: -1 } }).fetch()
            : [];
        const doneList = allReady
            ? toDosApi.find({ status: 'concluida' }, { sort: { completedAt: -1 } }).fetch()
            : [];
        
        return { loading: !allReady, pendingList, doneList };
    }, [searchFilter, pendingPage, donePage]);

    useEffect(() => {
        if(!loading){
            fetchCounts(searchFilter);
        }
    },[loading, searchFilter]);

    
}

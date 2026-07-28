import React, { useCallback, useContext, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTracker } from 'meteor/react-meteor-data';
import { IToDos, ToDoStatusValues  } from '../../api/toDosSch';
import { toDosApi } from '../../api/toDosApi';
import { ToDosModuleContext } from '../../toDosContainer';
import ToDosDetailView from './toDosDetailView';
import AppLayoutContext, { IAppLayoutContext } from '/imports/app/appLayoutProvider/appLayoutContext';

export interface IToDosDetailControllerContext {
    toDo: IToDos | null;
    loading: boolean;
    isCreate: boolean;
    onSave: (formData: Partial<IToDos>) => void;
    onCancel: () => void;
}

export const ToDosDetailControllerContext = React.createContext<IToDosDetailControllerContext>(
    {} as IToDosDetailControllerContext
);

const ToDosDetailController = () => {
    const { state, id } = useContext(ToDosModuleContext);
    const navigate = useNavigate();
    const sysLayoutContext = useContext<IAppLayoutContext>(AppLayoutContext);

    const isCreate = state === 'create';
    const filter = { _id: id };

    const { loading, toDo } = useTracker(() => {

        if (isCreate){ 
            return { 
                loading: false, 
                toDo: null 
            };
        }

        const subHandle = toDosApi.subscribe('toDosDetail', filter);
        const toDo = subHandle?.ready() ? (toDosApi.findOne(filter) as IToDos) ?? null : null;

        return {
            toDo,
            loading: !!subHandle && !subHandle.ready()
        };
    }, [id, state]);

    const onSave = useCallback(
        (formData: Partial<IToDos>) => {
            if (isCreate) {
                const newDoc: Partial<IToDos> = {
                    ...formData,
                    _id: id,
                    status:ToDoStatusValues.NAO_CONCLUIDA,
                    completed: false,
                    completedAt: null
                };
                toDosApi.insert(newDoc, (err: any, result: any) => {
                    if (err) {
                        sysLayoutContext.showNotification({
                            message: err.reason ?? 'Erro ao criar tarefa.',
                            type: 'error'
                        });
                        return;
                    }
                    sysLayoutContext.showNotification({
                        message: result?.message ?? 'Tarefa criada com sucesso!'
                    });
                    navigate('/toDos');
                });
            } else {
                toDosApi.update({ ...toDo, ...formData }, (err: any, result: any) => {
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
                    navigate('/toDos');
                });
            }
        },
        [id, state, toDo]
    );

    const onCancel = useCallback(() => {
        navigate('/toDos');
    }, []);

    const providerValues: IToDosDetailControllerContext = useMemo(
        () => ({ toDo, loading, isCreate, onSave, onCancel }),
        [toDo, loading, isCreate]
    );

    return (
        <ToDosDetailControllerContext.Provider value={providerValues}>
            <ToDosDetailView />
        </ToDosDetailControllerContext.Provider>
    );
};

export default ToDosDetailController;
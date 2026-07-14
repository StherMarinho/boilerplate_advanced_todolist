import React, { useContext, useRef } from 'react';
import { Typography, CircularProgress, Button } from '@mui/material';
import { ToDosDetailControllerContext } from './toDosDetailController';
import ToDosDetailStyles from './toDosDetailStyles';
import SysForm from '../../../../ui/components/sysForm/sysForm';
import SysTextField from '../../../../ui/components/sysFormFields/sysTextField/sysTextField';
import SysSwitch from '/imports/ui/components/sysFormFields/sysSwitch/sysSwitch';
import { SysSelectField } from '../../../../ui/components/sysFormFields/sysSelectField/sysSelectField';
import { ISysFormRef } from '../../../../ui/components/sysForm/typings';
import SysIcon from '../../../../ui/components/sysIcon/sysIcon';
import { toDosSch, IToDos } from '../../api/toDosSch';

const { title, description, priority, status, isPersonal } = toDosSch;
const toDosFormSch = { title, description, priority, status, isPersonal };

const ToDosDetailView = () => {
    const controller = useContext(ToDosDetailControllerContext);
    const { Container, LoadingContainer, FormContainer, ActionsContainer } = ToDosDetailStyles;
    const sysFormRef = useRef<ISysFormRef>(null);

    const handleSave = () => {
        if(!sysFormRef.current){
            return;
        }
        sysFormRef.current.submit();
    };

    const handleSubmit = (FormData:IToDos) =>{
        controller.onSave(FormData);
    };

    if (controller.loading) {
        return (
            <Container>
                <LoadingContainer>
                    <CircularProgress />
                    <Typography variant="body1">Aguarde, carregando tarefa...</Typography>
                </LoadingContainer>
            </Container>
        );
    }

    const initialDoc = controller.isCreate
        ? { priority: "baixa", status: "Não concluída", isPersonal: false }
        : (controller.toDo ?? {});

    return (
        <Container>
            <Typography variant="h5">
                {controller.isCreate ? 'Nova Tarefa' : 'Editar Tarefa'}
            </Typography>

            <FormContainer>
                <SysForm
                    schema={toDosFormSch}
                    ref={sysFormRef}
                    doc={initialDoc as IToDos}
                    mode="edit"
                    onSubmit={handleSubmit}
                >
                    <SysTextField
                        name="title"
                        placeholder="Ex.: Revisar relatório mensal"
                    />
                    <SysTextField
                        name="description"
                        label="Descrição da tarefa"
                        placeholder="Descreva a tarefa..."
                        required
                        multiline
                        rows={3}
                    />
                    <SysSelectField
                        name="priority"
                    />
                    {!controller.isCreate && (
                        <SysSelectField
                            name="status"
                        />
                    )}

                    <SysSwitch
                        name="isPersonal"
                        label='Tarefa Pessoal (Visível apenas para você)'
                    >
                    </SysSwitch>
                </SysForm>
            </FormContainer>

            <ActionsContainer>
                <Button variant="outlined" onClick={controller.onCancel}>
                    Cancelar
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSave}
                    startIcon={ 
                        <SysIcon 
                            name = {controller.isCreate ? 'add': 'check'}
                        >
                        </SysIcon>
                    }
                >
                    {controller.isCreate ? 'Criar Tarefa' : 'Salvar'}
                </Button>
            </ActionsContainer>
        </Container>
    );
};

export default ToDosDetailView;
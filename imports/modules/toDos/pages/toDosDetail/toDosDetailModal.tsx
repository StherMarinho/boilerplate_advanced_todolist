import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Typography, Button, Box, Chip, Divider } from '@mui/material';
import { IToDos, ToDoStatusValues, ToDoPriorityValues } from '../../api/toDosSch';
import SysIcon from '../../../../ui/components/sysIcon/sysIcon';
import { MaterialSymbolsIconsNames } from '/imports/ui/components/sysIcon/materialSymbolsIcons';

interface IToDosDetailModalProps {
    open: boolean;
    onClose: () => void;
    toDo: IToDos;
    onEdit: () => void;
}

interface IStatusConfig {
    label: string;
    color: 'default' | 'warning' | 'success';
    icon: MaterialSymbolsIconsNames;
}

interface IPriorityConfig {
    label: string;
    color:'default' | 'error' | 'warning';
}

const statusConfig: Record<string, IStatusConfig> = {
    [ToDoStatusValues.NAO_CONCLUIDA]: { label: 'Não concluída', color: 'default', icon: 'description'      },
    [ToDoStatusValues.EM_ANDAMENTO]:  { label: 'Em andamento',  color: 'warning', icon: 'historyToggleOff' },
    [ToDoStatusValues.CONCLUIDA]:     { label: 'Concluída',      color: 'success', icon: 'checkCircle'     },
};

const priorityConfig: Record<string, IPriorityConfig> = {
    [ToDoPriorityValues.BAIXA]: { label: 'Baixa', color: 'default' },
    [ToDoPriorityValues.MEDIA]: { label: 'Média', color: 'warning' },
    [ToDoPriorityValues.ALTA]:  { label: 'Alta',  color: 'error'   },
};

const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
};

const InfoRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
        {children}
    </Box>
);

const ToDosDetailModal: React.FC<IToDosDetailModalProps> = ({ open, onClose, toDo, onEdit }) => {
    const currentStatus = toDo.status ?? (toDo.completed ? ToDoStatusValues.CONCLUIDA : ToDoStatusValues.NAO_CONCLUIDA);
    const statusInfo = statusConfig[currentStatus] ?? statusConfig[ToDoStatusValues.NAO_CONCLUIDA];
    const priorityInfo = priorityConfig[toDo.priority ?? ToDoPriorityValues.MEDIA] ?? priorityConfig[ToDoPriorityValues.MEDIA];

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <SysIcon
                        name={statusInfo.icon}
                        sx={{ color: `${statusInfo.color}.main`, fontSize: 28 }}
                    />
                    <Typography variant="h6" sx={{ flex: 1 }}>
                        {toDo.title || 'Detalhe da Tarefa'}
                    </Typography>
                </Box>
            </DialogTitle>

            <DialogContent dividers>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    {toDo.description && (
                        <InfoRow label="Descrição">
                            <Typography variant="body1">{toDo.description}</Typography>
                        </InfoRow>
                    )}

                    <Divider />

                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <InfoRow label="Status">
                            <Chip
                                label={statusInfo.label}
                                color={statusInfo.color}
                                size="small"
                                icon={<SysIcon name={statusInfo.icon} sx={{ fontSize: '16px !important' }} />}
                            />
                        </InfoRow>

                        <InfoRow label="Prioridade">
                            <Chip
                                label={priorityInfo.label}
                                color={priorityInfo.color}
                                size="small"
                            />
                        </InfoRow>
                    </Box>

                    <Divider />

                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <InfoRow label="Criado por">
                            <Typography variant="body2">{toDo.createdByName ?? '—'}</Typography>
                        </InfoRow>
                        <InfoRow label="Criado em">
                            <Typography variant="body2">{formatDate(toDo.createdat)}</Typography>
                        </InfoRow>
                        {toDo.completed && toDo.completedAt && (
                            <InfoRow label="Concluída em">
                                <Typography variant="body2">{formatDate(toDo.completedAt)}</Typography>
                            </InfoRow>
                        )}
                    </Box>
                </Box>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} variant="outlined">Fechar</Button>
                <Button onClick={onEdit} variant="contained" startIcon={<SysIcon name="edit" />}>
                    Editar
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ToDosDetailModal;
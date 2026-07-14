import React, { useContext, useRef } from 'react';
import {
    Typography, Button, Box, CircularProgress, Avatar, Link, Tooltip
} from '@mui/material';
import SysForm from '/imports/ui/components/sysForm/sysForm';
import SysTextField from '/imports/ui/components/sysFormFields/sysTextField/sysTextField';
import SysFormButton from '/imports/ui/components/sysFormFields/sysFormButton/sysFormButton';
import SysIcon from '/imports/ui/components/sysIcon/sysIcon';
import SysAvatar from '/imports/ui/components/sysAvatar/sysAvatar';
import { ISysFormRef } from '../../../../ui/components/sysForm/typings';
import {
    UserProfileMeContext,
    AVATAR_PRESETS,
    AvatarSelection,
} from './userProfileMeController';
import userProfileMeStyles from './userProfileMeStyles';

const UserProfileMeView: React.FC = () => {
    const {
        user, loading, schema, onSubmit, onCancel,
        avatarSelection, setAvatarSelection,
        fileInputRef, onFileChange, uploadingFile,
    } = useContext(UserProfileMeContext);
    const sysFormRef = useRef<ISysFormRef>(null);
    const {
        Container, FormCard, TitleContainer,
        AvatarPickerSection, AvatarGrid, AvatarOptionWrapper,
        FieldsForm, Actions,
    } = userProfileMeStyles;

    if (loading && !user?._id) {
        return (
            <Container>
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                </Box>
            </Container>
        );
    }

    // Avatar de preview (64px) conforme seleção atual
    const renderPreview = () => {
        if (avatarSelection.type === 'upload') {
            return (
                <Box sx={{ position: 'relative' }}>
                    <Avatar src={avatarSelection.uploadUrl} sx={{ width: 72, height: 72 }} />
                    {uploadingFile && (
                        <CircularProgress
                            size={72}
                            sx={{ position: 'absolute', top: 0, left: 0, color: 'primary.main', opacity: 0.6 }}
                        />
                    )}
                </Box>
            );
        }
        if (avatarSelection.type === 'preset') {
            return <Avatar src={avatarSelection.url} sx={{ width: 72, height: 72 }} />;
        }
        // 'letter'
        return <SysAvatar name={user?.username} sx={{ width: 72, height: 72, fontSize: 30 }} />;
    };

    // Verifica se um preset está selecionado
    const isPresetSelected = (presetId: string) =>
        avatarSelection.type === 'preset' && avatarSelection.presetId === presetId;

    return (
        <Container>
            <FormCard sx={{ boxShadow: 6 }}>
                <TitleContainer>
                    <Typography variant="h5">Meu Perfil</Typography>
                    <Typography color="text.secondary" variant="body2">
                        Atualize suas informações pessoais
                    </Typography>
                </TitleContainer>

                {/* ── Seletor de Avatar ──────────────────────────────────── */}
                <AvatarPickerSection>
                    {/* Preview */}
                    {renderPreview()}

                    <Typography variant="caption" color="text.secondary">
                        Escolha um avatar
                    </Typography>

                    <AvatarGrid>
                        {/* Opção: letra inicial */}
                        <Tooltip title="Usar inicial do nome" placement="top">
                            <AvatarOptionWrapper
                                data-selected={avatarSelection.type === 'letter'}
                                onClick={() => setAvatarSelection({ type: 'letter' })}
                                aria-label="Usar inicial do nome"
                            >
                                <SysAvatar
                                    name={user?.username}
                                    sx={{ width: 40, height: 40, fontSize: 17 }}
                                />
                            </AvatarOptionWrapper>
                        </Tooltip>

                        {/* 10 avatares pré-definidos */}
                        {AVATAR_PRESETS.map((preset) => (
                            <Tooltip key={preset.id} title={preset.label} placement="top">
                                <AvatarOptionWrapper
                                    data-selected={isPresetSelected(preset.id)}
                                    onClick={() =>
                                        setAvatarSelection({
                                            type: 'preset',
                                            presetId: preset.id,
                                            url: preset.url,
                                        })
                                    }
                                    aria-label={preset.label}
                                >
                                    <Avatar
                                        src={preset.url}
                                        sx={{ width: 40, height: 40 }}
                                        imgProps={{ loading: 'lazy' }}
                                    />
                                </AvatarOptionWrapper>
                            </Tooltip>
                        ))}
                    </AvatarGrid>

                    {/* Upload de arquivo */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {uploadingFile ? (
                            <Typography variant="caption" color="text.secondary">
                                Enviando imagem...
                            </Typography>
                        ) : (
                            <Link
                                component="button"
                                variant="caption"
                                underline="hover"
                                onClick={() => fileInputRef.current?.click()}
                                sx={{ color: 'text.secondary', cursor: 'pointer' }}
                            >
                                Ou enviar uma foto
                            </Link>
                        )}
                    </Box>

                    {/* Input de arquivo oculto */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png, image/jpeg, image/webp"
                        style={{ display: 'none' }}
                        onChange={onFileChange}
                    />
                </AvatarPickerSection>
                {/* ──────────────────────────────────────────────────────── */}

                <SysForm
                    schema={schema}
                    doc={user}
                    mode="edit"
                    onSubmit={onSubmit}
                    ref={sysFormRef}
                    loading={loading}
                >
                    <FieldsForm>
                        <SysTextField 
                            name="username" 
                            placeholder="Ex.: Joana Silva" 
                        />
                        <SysTextField
                            name="email"
                            placeholder="Ex.: joanasilva@email.com"
                            type="email"
                        />
                        <Actions>
                            <Button
                                variant="outlined"
                                startIcon={<SysIcon name="close" />}
                                onClick={onCancel}
                            >
                                Cancelar
                            </Button>
                            <SysFormButton startIcon={<SysIcon name="check" />}>
                                Salvar
                            </SysFormButton>
                        </Actions>
                    </FieldsForm>
                </SysForm>
            </FormCard>
        </Container>
    );
};

export default UserProfileMeView;
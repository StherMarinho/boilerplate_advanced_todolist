import React, { useCallback, useContext, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTracker } from 'meteor/react-meteor-data';
import { IUserProfile } from '../../api/userProfileSch';
import { userprofileApi } from '../../api/userProfileApi';
import { IMeteorError } from '/imports/typings/IMeteorError';
import AppLayoutContext, { IAppLayoutContext } from '/imports/app/appLayoutProvider/appLayoutContext';
import AuthContext, { IAuthContext } from '/imports/app/authProvider/authContext';
import UserProfileMeView from './userProfileMeView';
import { ISchema } from '/imports/typings/ISchema';
import { Meteor } from 'meteor/meteor';

export const AVATAR_PRESETS = Array.from({ length: 10 }, (_, i) => ({
    id: `avatar${i + 1}`,
    url: `/images/avatars/avatar${i + 1}.png`,
    label: `Avatar ${i + 1}`,
}));

export type AvatarSelection =
    | { type: 'letter' }
    | { type: 'preset'; presetId: string; url: string }
    | { type: 'upload'; uploadUrl: string };

interface IUserProfileMeContext {
    user: IUserProfile;
    loading: boolean;
    schema: ISchema<IUserProfile>;
    onSubmit: (doc: IUserProfile) => void;
    onCancel: () => void;
    avatarSelection: AvatarSelection;
    setAvatarSelection: (sel: AvatarSelection) => void;
    fileInputRef: React.RefObject<HTMLInputElement>;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    uploadingFile: boolean;
}

export const UserProfileMeContext = React.createContext<IUserProfileMeContext>(
    {} as IUserProfileMeContext
);

function avatarFromUser(user: IUserProfile): AvatarSelection {
    if (!user?.avatarData) return { type: 'letter' };
    try {
        const parsed = JSON.parse(user.avatarData);
        if (parsed.type === 'preset' && parsed.presetId) {
            const preset = AVATAR_PRESETS.find(p => p.id === parsed.presetId);
            if (preset) return { type: 'preset', presetId: preset.id, url: preset.url };
        }
        if (parsed.type === 'upload' && parsed.uploadUrl) {
            return { type: 'upload', uploadUrl: parsed.uploadUrl };
        }
    } catch {
        return { type: 'letter' };
    }
    return { type: 'letter' };
}

const UserProfileMeController: React.FC = () => {
    const { showNotification } = useContext<IAppLayoutContext>(AppLayoutContext);
    const { user: authUser } = useContext<IAuthContext>(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [avatarSelection, setAvatarSelection] = useState<AvatarSelection>({ type: 'letter' });
    // Ref espelha o state — evita closure stale no onSubmit
    const avatarSelectionRef = useRef<AvatarSelection>({ type: 'letter' });
    const fileInputRef = useRef<HTMLInputElement>(null);
    const lastInitializedUserId = useRef<string | undefined>(undefined);

    const { user, trackerLoading } = useTracker(() => {
        if (!authUser?._id) return { user: {} as IUserProfile, trackerLoading: false };
        const subHandle = userprofileApi.subscribe('userProfileDetail', { _id: authUser._id });
        const user = subHandle?.ready()
            ? (userprofileApi.findOne({ _id: authUser._id }) as IUserProfile)
            : ({} as IUserProfile);
        return { user, trackerLoading: !subHandle?.ready() };
    }, [authUser?._id]);

    // Mantém ref e state sempre sincronizados
    const updateAvatarSelection = useCallback((sel: AvatarSelection) => {
        avatarSelectionRef.current = sel;
        setAvatarSelection(sel);
    }, []);

    // Inicializa avatarSelection com o valor do banco, apenas uma vez por usuário
    useTracker(() => {
        if (user?._id && lastInitializedUserId.current !== user._id) {
            lastInitializedUserId.current = user._id;
            updateAvatarSelection(avatarFromUser(user));
        }
    }, [user]);

    const onSubmit = useCallback((doc: IUserProfile) => {
        setLoading(true);

        const emailChanged = doc.email !== user?.email;

        // Lê do ref — nunca fica stale independente de quando onSubmit foi criado
        const currentSelection = avatarSelectionRef.current;
        let avatarData = '';
        if (currentSelection.type === 'preset') {
            avatarData = JSON.stringify({ type: 'preset', presetId: currentSelection.presetId });
        } else if (currentSelection.type === 'upload') {
            avatarData = JSON.stringify({ type: 'upload', uploadUrl: currentSelection.uploadUrl });
        }

        const docFinal: IUserProfile = { ...doc, avatarData };

        userprofileApi['upsert'](docFinal, (e: IMeteorError) => {
            setLoading(false);
            if (!e) {
                showNotification({ type: 'success', message: 'Perfil atualizado com sucesso!' });
                if (emailChanged) {
                    Meteor.logout(() => navigate('/signin'));
                } else {
                    navigate('/');
                }
            } else {
                showNotification({ type: 'error', message: `Erro ao atualizar perfil: ${e.reason}` });
            }
        });
    // avatarSelection removido das deps — lido via ref
    }, [user?.email, showNotification, navigate]);

    const onCancel = useCallback(() => navigate('/'), [navigate]);

    const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 1024 * 1024) {
            showNotification({ type: 'warning', message: 'A imagem deve ter no máximo 1MB.' });
            return;
        }

        setUploadingFile(true);
        const reader = new FileReader();

        reader.onloadend = () => {
            const base64 = reader.result as string;
            updateAvatarSelection({ type: 'upload', uploadUrl: base64 });
            setUploadingFile(false);
        };

        reader.onerror = () => {
            setUploadingFile(false);
            showNotification({ type: 'error', message: 'Erro ao ler a imagem.' });
        };

        reader.readAsDataURL(file);
    }, [showNotification, updateAvatarSelection]);

    const { username, email, avatarData } = userprofileApi.getSchema();
    const schemaReduzido = { username, email, avatarData };

    return (
        <UserProfileMeContext.Provider
            value={{
                user,
                loading: loading || trackerLoading,
                schema: schemaReduzido as ISchema<IUserProfile>,
                onSubmit,
                onCancel,
                avatarSelection,
                setAvatarSelection: updateAvatarSelection,
                fileInputRef,
                onFileChange,
                uploadingFile,
            }}
        >
            <UserProfileMeView />
        </UserProfileMeContext.Provider>
    );
};

export default UserProfileMeController;
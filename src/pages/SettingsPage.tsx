import React, { useEffect, useState } from 'react';
import { fetchSettings, updateSettings, type SystemSettings } from '../services/adminApi';

const SettingsPage: React.FC = () => {
    const [settings, setSettings] = useState<SystemSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const data = await fetchSettings();
            setSettings(data);
        } catch (error) {
            console.error('Failed to load settings', error);
            alert('Failed to load settings');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!settings) return;
        setSaving(true);
        try {
            await updateSettings(settings);
            alert('Settings updated successfully!');
        } catch (error) {
            console.error('Failed to update settings', error);
            alert('Failed to update settings');
        } finally {
            setSaving(false);
        }
    };

    const updateWindow = (
        type: 'menuPostingWindows' | 'orderingWindows',
        index: number,
        field: 'start' | 'end',
        value: string
    ) => {
        if (!settings) return;
        const newWindows = [...settings[type]];
        newWindows[index] = { ...newWindows[index], [field]: value };
        setSettings({ ...settings, [type]: newWindows });
    };

    const addWindow = (type: 'menuPostingWindows' | 'orderingWindows') => {
        if (!settings) return;
        setSettings({
            ...settings,
            [type]: [...settings[type], { start: '09:00', end: '10:00' }]
        });
    };

    const removeWindow = (type: 'menuPostingWindows' | 'orderingWindows', index: number) => {
        if (!settings) return;
        const newWindows = settings[type].filter((_, i) => i !== index);
        setSettings({ ...settings, [type]: newWindows });
    };

    const updateDeactivationTime = (index: number, value: string) => {
        if (!settings) return;
        const newTimes = [...settings.autoDeactivationTimes];
        newTimes[index] = value;
        setSettings({ ...settings, autoDeactivationTimes: newTimes });
    };

    const addDeactivationTime = () => {
        if (!settings) return;
        setSettings({
            ...settings,
            autoDeactivationTimes: [...settings.autoDeactivationTimes, '12:00']
        });
    };

    const removeDeactivationTime = (index: number) => {
        if (!settings) return;
        const newTimes = settings.autoDeactivationTimes.filter((_, i) => i !== index);
        setSettings({ ...settings, autoDeactivationTimes: newTimes });
    };

    if (loading) return <div className="p-6">Loading settings...</div>;
    if (!settings) return <div className="p-6">Error loading settings.</div>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">System Settings</h1>

            {/* Menu Posting Windows */}
            <div className="mb-8 bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4">Menu Posting Hours</h2>
                <p className="text-gray-500 mb-4 text-sm">Times when Moms can upload/activate menus.</p>
                {settings.menuPostingWindows.map((window, index) => (
                    <div key={index} className="flex items-center gap-4 mb-2">
                        <input
                            type="time"
                            value={window.start}
                            onChange={(e) => updateWindow('menuPostingWindows', index, 'start', e.target.value)}
                            className="border p-2 rounded"
                        />
                        <span>to</span>
                        <input
                            type="time"
                            value={window.end}
                            onChange={(e) => updateWindow('menuPostingWindows', index, 'end', e.target.value)}
                            className="border p-2 rounded"
                        />
                        <button
                            onClick={() => removeWindow('menuPostingWindows', index)}
                            className="text-red-500 hover:text-red-700"
                        >
                            Remove
                        </button>
                    </div>
                ))}
                <button
                    onClick={() => addWindow('menuPostingWindows')}
                    className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                    + Add Window
                </button>
            </div>

            {/* Ordering Windows */}
            <div className="mb-8 bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4">Ordering Hours</h2>
                <p className="text-gray-500 mb-4 text-sm">Times when Customers can place/cancel orders.</p>
                {settings.orderingWindows.map((window, index) => (
                    <div key={index} className="flex items-center gap-4 mb-2">
                        <input
                            type="time"
                            value={window.start}
                            onChange={(e) => updateWindow('orderingWindows', index, 'start', e.target.value)}
                            className="border p-2 rounded"
                        />
                        <span>to</span>
                        <input
                            type="time"
                            value={window.end}
                            onChange={(e) => updateWindow('orderingWindows', index, 'end', e.target.value)}
                            className="border p-2 rounded"
                        />
                        <button
                            onClick={() => removeWindow('orderingWindows', index)}
                            className="text-red-500 hover:text-red-700"
                        >
                            Remove
                        </button>
                    </div>
                ))}
                <button
                    onClick={() => addWindow('orderingWindows')}
                    className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                    + Add Window
                </button>
            </div>

            {/* Auto Deactivation */}
            <div className="mb-8 bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4">Auto Deactivation Times</h2>
                <p className="text-gray-500 mb-4 text-sm">Times when all menus are automatically deactivated.</p>
                {settings.autoDeactivationTimes.map((time, index) => (
                    <div key={index} className="flex items-center gap-4 mb-2">
                        <input
                            type="time"
                            value={time}
                            onChange={(e) => updateDeactivationTime(index, e.target.value)}
                            className="border p-2 rounded"
                        />
                        <button
                            onClick={() => removeDeactivationTime(index)}
                            className="text-red-500 hover:text-red-700"
                        >
                            Remove
                        </button>
                    </div>
                ))}
                <button
                    onClick={addDeactivationTime}
                    className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                    + Add Time
                </button>
            </div>

            <button
                onClick={handleSave}
                disabled={saving}
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
                {saving ? 'Saving...' : 'Save Settings'}
            </button>
        </div>
    );
};

export default SettingsPage;

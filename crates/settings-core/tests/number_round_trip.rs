use proptest::prelude::*;
use settings_core::{
    ApplyMode, PreservedEntries, SettingDefinition, SettingId, SettingKind, SettingScope,
    SettingValue, SettingsRegistry, SettingsState, export_scope_json, import_scope_json,
};

fn id() -> SettingId {
    SettingId::new("camera.sensitivity").unwrap()
}

fn round_trip(value: f64, max: f64) -> SettingValue {
    let mut registry = SettingsRegistry::new();
    registry
        .register(SettingDefinition {
            id: id(),
            kind: SettingKind::Number { min: 0.0, max },
            default: SettingValue::Number(0.0),
            scope: SettingScope::User,
            apply_mode: ApplyMode::Immediate,
            availability: None,
        })
        .unwrap();
    let mut state = SettingsState::new();
    state
        .set(&registry, &id(), SettingValue::Number(value))
        .unwrap();
    let preserved = PreservedEntries::new(SettingScope::User).unwrap();
    let json = export_scope_json(&registry, &state, SettingScope::User, &preserved).unwrap();
    let loaded = import_scope_json(&registry, SettingScope::User, &json).unwrap();
    assert_eq!(loaded.diagnostics, [], "stored as {json}");
    loaded
        .state
        .effective_value(&registry, &id())
        .unwrap()
        .clone()
}

proptest! {
    /// The value is also the maximum, so loading it one bit too high would reject it.
    #[test]
    fn a_stored_number_loads_bit_for_bit(value in 0.0f64..1000.0) {
        prop_assert_eq!(round_trip(value, value), SettingValue::Number(value));
    }
}

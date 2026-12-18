import json
import math
from pathlib import Path

import unreal

root = Path(unreal.Paths.project_dir()).resolve()
levels = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
library = unreal.EditorAssetLibrary
if library.does_asset_exist('/Game/Chronos'):
    if not levels.load_level('/Game/Chronos'):
        raise RuntimeError('Unable to load Chronos map')
elif not levels.new_level('/Game/Chronos'):
    raise RuntimeError('Unable to create Chronos map')

asset_path = '/Game/BP_PrimeContinuum'
bp = unreal.load_asset(asset_path) if library.does_asset_exist(asset_path) else None
sub = unreal.get_engine_subsystem(unreal.SubobjectDataSubsystem)
if not bp:
    factory = unreal.BlueprintFactory()
    factory.set_editor_property('parent_class', unreal.Actor)
    bp = unreal.AssetToolsHelpers.get_asset_tools().create_asset('BP_PrimeContinuum', '/Game', None, factory)
    handle = sub.k2_gather_subobject_data_for_blueprint(bp)[0]
    added, error = sub.add_new_subobject(unreal.AddNewSubobjectParams(
        parent_handle=handle, new_class=unreal.SplineComponent, blueprint_context=bp))
    if str(error):
        raise RuntimeError(str(error))

data_api = unreal.SubobjectDataBlueprintFunctionLibrary
components = [data_api.get_object(sub.k2_find_subobject_data_from_handle(handle))
              for handle in sub.k2_gather_subobject_data_for_blueprint(bp)]
spline = next(obj for obj in components if isinstance(obj, unreal.SplineComponent))
space = unreal.SplineCoordinateSpace.LOCAL
bp.modify()
spline.modify()
spline.clear_spline_points(False)
for i in range(25):
    u = i/24
    spline.add_spline_point(unreal.Vector(u*18000, 220*math.sin(u*22)+150*math.sin(u*9),
                                         110*math.sin(u*14)-100*math.cos(u*23)), space, False)
spline.update_spline()
points = []
for i in range(193):
    v = spline.get_location_at_spline_input_key(i/8, space)
    points.append([round(v.y/100, 5), round(v.z/100, 5)])

unreal.BlueprintEditorLibrary.compile_blueprint(bp)
if not library.save_loaded_asset(bp, only_if_is_dirty=False):
    raise RuntimeError('Could not save the authored spline')
for previous in actors.get_all_level_actors():
    if previous.get_actor_label() == 'Prime Continuum':
        actors.destroy_actor(previous)
actor = actors.spawn_actor_from_class(library.load_blueprint_class(asset_path), unreal.Vector())
actor.set_actor_label('Prime Continuum')
assert actor.get_component_by_class(unreal.SplineComponent).get_number_of_spline_points() == 25
if not levels.save_current_level():
    raise RuntimeError('Could not save Chronos map')
(root/'prime.json').write_text(json.dumps(points), encoding='utf-8')

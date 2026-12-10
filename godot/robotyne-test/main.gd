# Robotyne test scene (docs/spilldesign2.md 72.7). Everything is built at runtime from the
# repository's own files, so nothing needs importing:
#   public/slices/robotyne-dem.png   601 x 601 heights in decimetres + 32768 (R high, G low byte), 20 m apart
#   public/assets/terrain/*.jpg      the Poly Haven strips the Three.js view uses
# Load: 1000 soldiers, 100 vehicles, grass, forest belts, smoke, sun with shadows.
# Camera: 45 degrees, 40 m over the ground at the lowest. WASD pans, wheel zooms, Q/E rotate.
# F1 toggles shadows, F2 grass, F3 the figures, to see what costs what.
extends Node3D

const DEM_N := 601
const DEM_STEP := 20.0
const SIZE_M := 3000.0          # the part of the slice that is built (3 x 3 km around the centre)
const GRID := 300               # terrain vertices per side
const SOLDIERS := 1000
const VEHICLES := 100
const GRASS := 60000

var root_dir := ""
var dem := PackedInt32Array()
var cam: Camera3D
var cam_target := Vector3.ZERO
var cam_dist := 300.0
var cam_heading := 0.0
var fps_label: Label
var sun: DirectionalLight3D
var grass_mm: MultiMeshInstance3D
var figures: Node3D
var soldier_mm: MultiMesh
var t := 0.0

func _ready() -> void:
	root_dir = ProjectSettings.globalize_path("res://").path_join("../..").simplify_path()
	_load_dem()
	_build_env()
	_build_terrain()
	_build_grass()
	_build_belts()
	_build_figures()
	_build_smoke()
	_build_ui()

func _load_dem() -> void:
	var img := Image.load_from_file(root_dir.path_join("public/slices/robotyne-dem.png"))
	dem.resize(DEM_N * DEM_N)
	if img == null:
		push_warning("robotyne-dem.png not found, flat ground")
		return
	img.convert(Image.FORMAT_RGB8)
	var px := img.get_data()
	for i in DEM_N * DEM_N:
		dem[i] = ((px[i * 3] << 8) | px[i * 3 + 1]) - 32768

func height(x: float, z: float) -> float:
	# x east, z south, metres from the slice centre.
	var gx := clampf(x / DEM_STEP + (DEM_N - 1) * 0.5, 0.0, DEM_N - 1.001)
	var gy := clampf(-z / DEM_STEP + (DEM_N - 1) * 0.5, 0.0, DEM_N - 1.001)
	var ix := int(gx)
	var iy := int(gy)
	var fx := gx - ix
	var fy := gy - iy
	var row := (DEM_N - 1 - iy)
	var h00 := dem[row * DEM_N + ix]
	var h10 := dem[row * DEM_N + ix + 1]
	var h01 := dem[(row - 1) * DEM_N + ix] if row > 0 else h00
	var h11 := dem[(row - 1) * DEM_N + ix + 1] if row > 0 else h10
	return (lerpf(lerpf(h00, h10, fx), lerpf(h01, h11, fx), fy)) * 0.1 - 100.0

func _strip_layer(file: String, layer: int) -> ImageTexture:
	var img := Image.load_from_file(root_dir.path_join("public/assets/terrain/" + file))
	if img == null:
		return null
	var w := img.get_width()
	var sub := img.get_region(Rect2i(0, layer * w, w, w))
	sub.generate_mipmaps()
	return ImageTexture.create_from_image(sub)

func _build_env() -> void:
	var env := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	sky.sky_material = ProceduralSkyMaterial.new()
	e.sky = sky
	e.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	e.fog_enabled = true
	e.fog_density = 0.0004
	e.fog_light_color = Color(0.75, 0.8, 0.85)
	env.environment = e
	add_child(env)
	sun = DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-35, 120, 0)
	sun.light_energy = 1.3
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 1500.0
	add_child(sun)
	cam = Camera3D.new()
	cam.far = 20000.0
	cam.fov = 45.0
	add_child(cam)

func _build_terrain() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var step := SIZE_M / GRID
	for j in GRID + 1:
		for i in GRID + 1:
			var x := -SIZE_M * 0.5 + i * step
			var z := -SIZE_M * 0.5 + j * step
			st.set_uv(Vector2(x / 5.0, z / 5.0))
			st.add_vertex(Vector3(x, height(x, z), z))
	for j in GRID:
		for i in GRID:
			var a := j * (GRID + 1) + i
			st.add_index(a); st.add_index(a + 1); st.add_index(a + GRID + 1)
			st.add_index(a + 1); st.add_index(a + GRID + 2); st.add_index(a + GRID + 1)
	st.generate_normals()
	st.generate_tangents()
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	var m := StandardMaterial3D.new()
	# Layer 1 is wheat in src/data/close-materials.json.
	m.albedo_texture = _strip_layer("albedo.jpg", 1)
	m.albedo_color = Color(1.0, 0.88, 0.63)
	m.normal_enabled = true
	m.normal_texture = _strip_layer("normal.jpg", 1)
	m.roughness_texture = _strip_layer("roughness.jpg", 1)
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	mi.material_override = m
	add_child(mi)

func _build_grass() -> void:
	var blade := QuadMesh.new()
	blade.size = Vector2(0.08, 0.5)
	blade.center_offset = Vector3(0, 0.25, 0)
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.55, 0.52, 0.25)
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	blade.material = m
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = blade
	mm.instance_count = GRASS
	var rng := RandomNumberGenerator.new()
	rng.seed = 1
	for i in GRASS:
		var x := rng.randf_range(-400, 400)
		var z := rng.randf_range(-400, 400)
		mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, rng.randf() * TAU), Vector3(x, height(x, z), z)))
	grass_mm = MultiMeshInstance3D.new()
	grass_mm.multimesh = mm
	grass_mm.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(grass_mm)

func _build_belts() -> void:
	# Three forest belts across the fields, poplars as cones on cylinders.
	var crown := CylinderMesh.new()
	crown.top_radius = 0.3
	crown.bottom_radius = 2.2
	crown.height = 14.0
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.22, 0.32, 0.15)
	crown.material = m
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = crown
	mm.instance_count = 3 * 400
	var rng := RandomNumberGenerator.new()
	rng.seed = 2
	var k := 0
	for b in 3:
		var z0 := -600.0 + b * 600.0
		for i in 400:
			var x := -1400.0 + i * 7.0 + rng.randf_range(-1.5, 1.5)
			var z := z0 + rng.randf_range(-6, 6)
			mm.set_instance_transform(k, Transform3D(Basis.IDENTITY.scaled(Vector3.ONE * rng.randf_range(0.8, 1.2)), Vector3(x, height(x, z) + 7.0, z)))
			k += 1
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	add_child(mi)

func _build_figures() -> void:
	figures = Node3D.new()
	add_child(figures)
	var body := CapsuleMesh.new()
	body.radius = 0.25
	body.height = 1.75
	var sm := StandardMaterial3D.new()
	sm.albedo_color = Color(0.33, 0.36, 0.25)
	body.material = sm
	soldier_mm = MultiMesh.new()
	soldier_mm.transform_format = MultiMesh.TRANSFORM_3D
	soldier_mm.mesh = body
	soldier_mm.instance_count = SOLDIERS
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = soldier_mm
	figures.add_child(mi)
	var hull := BoxMesh.new()
	hull.size = Vector3(3.4, 2.2, 6.8)
	var vm := StandardMaterial3D.new()
	vm.albedo_color = Color(0.28, 0.31, 0.2)
	hull.material = vm
	var vmm := MultiMesh.new()
	vmm.transform_format = MultiMesh.TRANSFORM_3D
	vmm.mesh = hull
	vmm.instance_count = VEHICLES
	for i in VEHICLES:
		var x := -500.0 + (i % 20) * 50.0
		var z := 150.0 + floorf(i / 20.0) * 35.0
		vmm.set_instance_transform(i, Transform3D(Basis.IDENTITY, Vector3(x, height(x, z) + 1.1, z)))
	var vi := MultiMeshInstance3D.new()
	vi.multimesh = vmm
	figures.add_child(vi)

func _place_soldiers() -> void:
	for i in SOLDIERS:
		var x := -500.0 + (i % 100) * 10.0 + sin(t * 0.7 + i) * 0.5
		var z := 80.0 - floorf(i / 100.0) * 12.0 - fmod(t * 1.4, 60.0)
		soldier_mm.set_instance_transform(i, Transform3D(Basis.IDENTITY, Vector3(x, height(x, z) + 0.88, z)))

func _build_smoke() -> void:
	for i in 6:
		var p := GPUParticles3D.new()
		p.amount = 300
		p.lifetime = 8.0
		var pm := ParticleProcessMaterial.new()
		pm.direction = Vector3(0, 1, 0)
		pm.spread = 20.0
		pm.initial_velocity_min = 1.0
		pm.initial_velocity_max = 3.0
		pm.gravity = Vector3(1.5, 0.4, 0)
		pm.scale_min = 4.0
		pm.scale_max = 10.0
		p.process_material = pm
		var q := QuadMesh.new()
		var qm := StandardMaterial3D.new()
		qm.albedo_color = Color(0.4, 0.4, 0.4, 0.25)
		qm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		qm.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
		qm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		q.material = qm
		p.draw_pass_1 = q
		var x := -300.0 + i * 120.0
		var z := -20.0 + (i % 2) * 60.0
		p.position = Vector3(x, height(x, z), z)
		add_child(p)

func _build_ui() -> void:
	var layer := CanvasLayer.new()
	fps_label = Label.new()
	fps_label.position = Vector2(12, 8)
	fps_label.add_theme_font_size_override("font_size", 20)
	layer.add_child(fps_label)
	add_child(layer)

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP: cam_dist = maxf(40.0 / sin(deg_to_rad(45)), cam_dist * 0.88)
		if e.button_index == MOUSE_BUTTON_WHEEL_DOWN: cam_dist = minf(6000.0, cam_dist / 0.88)
	if e is InputEventKey and e.pressed:
		match e.keycode:
			KEY_F1: sun.shadow_enabled = not sun.shadow_enabled
			KEY_F2: grass_mm.visible = not grass_mm.visible
			KEY_F3: figures.visible = not figures.visible

func _process(dt: float) -> void:
	t += dt
	_place_soldiers()
	var pan := Vector3.ZERO
	if Input.is_key_pressed(KEY_W): pan.z -= 1
	if Input.is_key_pressed(KEY_S): pan.z += 1
	if Input.is_key_pressed(KEY_A): pan.x -= 1
	if Input.is_key_pressed(KEY_D): pan.x += 1
	if Input.is_key_pressed(KEY_Q): cam_heading += dt
	if Input.is_key_pressed(KEY_E): cam_heading -= dt
	cam_target += pan.rotated(Vector3.UP, cam_heading) * cam_dist * dt
	cam_target.y = height(cam_target.x, cam_target.z)
	var tilt := deg_to_rad(45)
	var off := Vector3(0, sin(tilt), cos(tilt)).rotated(Vector3.UP, cam_heading) * cam_dist
	cam.position = cam_target + off
	cam.look_at(cam_target)
	fps_label.text = "%d fps  %.1f ms  soldater %d  kjøretøy %d  gress %d  skygger %s" % [Engine.get_frames_per_second(), 1000.0 / maxf(1, Engine.get_frames_per_second()), SOLDIERS, VEHICLES, GRASS if grass_mm.visible else 0, "på" if sun.shadow_enabled else "av"]

mod rag_engine;

#[tauri::command]
fn log_event(event_type: String, message: String) {
    let log_line = format!("[{}] {}", event_type, message);
    println!("{}", log_line);
    log::info!("{}", log_line);
}

#[tauri::command]
fn store_embedding(vault_path: String, id: String, vector: Vec<f32>) -> Result<(), String> {
    let mut docs = rag_engine::load_index(&vault_path);
    // Remove if already exists to overwrite
    docs.retain(|d| d.id != id);
    docs.push(rag_engine::VectorDocument { id, vector });
    rag_engine::save_index(&vault_path, &docs)
}

#[derive(serde::Serialize)]
struct SearchResult {
    id: String,
    score: f32,
}

#[tauri::command]
fn search_similar(vault_path: String, query_vector: Vec<f32>, limit: usize) -> Result<Vec<SearchResult>, String> {
    let docs = rag_engine::load_index(&vault_path);
    let mut results: Vec<SearchResult> = docs.into_iter().map(|doc| {
        let score = rag_engine::cosine_similarity(&query_vector, &doc.vector);
        SearchResult { id: doc.id, score }
    }).collect();
    
    // Sort descending by score
    results.sort_by(|a, b| b.score.partial_cmp(&a.score).unwrap_or(std::cmp::Ordering::Equal));
    results.truncate(limit);
    Ok(results)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![log_event, store_embedding, search_similar])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

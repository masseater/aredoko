mod build_tray;
mod builder;
pub mod protocol;
mod run_server;
pub mod ui;

pub use builder::run;

#[global_allocator]
static ALLOCATOR: mimalloc::MiMalloc = mimalloc::MiMalloc;

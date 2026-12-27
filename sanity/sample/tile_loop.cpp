// One tile at a time: load it, compute on it, store it
tile_row: for (int r = 0; r < ROWS; r += TR) {
  tile_col: for (int c = 0; c < COLS; c += TC) {
    #pragma HLS LOOP_FLATTEN off
    load_tile(ddr_in, ifm, r, c);
    conv_tile(ifm, weights, ofm);
    store_tile(ofm, ddr_out, r, c);
  }
}

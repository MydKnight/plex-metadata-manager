import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Toolbar,
  Box,
  CircularProgress,
  Typography,
  Tooltip
} from '@mui/material';
import {
  Home as HomeIcon,
  Movie as MovieIcon,
  VideoLibrary as VideoLibraryIcon
} from '@mui/icons-material';

const drawerWidth = 240;

const Sidebar = ({ open, libraries, loading }) => {
  const location = useLocation();
  
  return (
    <Drawer
      variant="persistent"
      open={open}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
        },
      }}
    >
      <Toolbar />
      <Box sx={{ overflow: 'auto' }}>
        <List>
          <ListItem 
            button 
            component={Link} 
            to="/"
            selected={location.pathname === '/'}
          >
            <ListItemIcon>
              <HomeIcon />
            </ListItemIcon>
            <ListItemText primary="Home" />
          </ListItem>
        </List>
        
        <Divider />
        
        <List>
          <ListItem>
            <ListItemIcon>
              <VideoLibraryIcon />
            </ListItemIcon>
            <ListItemText primary="Libraries" />
          </ListItem>
          
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
              <CircularProgress size={24} />
            </Box>
          ) : libraries && libraries.length > 0 ? (
            libraries.map((library) => (
              <Tooltip 
                key={library.id} 
                title={library.title} 
                placement="right"
                disableHoverListener={!open}
              >
                <ListItem
                  button
                  component={Link}
                  to={`/libraries/${library.id}`}
                  selected={location.pathname === `/libraries/${library.id}`}
                  sx={{ pl: 4 }}
                >
                  <ListItemIcon>
                    <MovieIcon />
                  </ListItemIcon>
                  <ListItemText 
                    primary={library.title} 
                    primaryTypographyProps={{
                      noWrap: true,
                      style: { textOverflow: 'ellipsis' }
                    }}
                  />
                </ListItem>
              </Tooltip>
            ))
          ) : (
            <ListItem sx={{ pl: 4 }}>
              <Typography variant="body2" color="text.secondary">
                No libraries found
              </Typography>
            </ListItem>
          )}
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
